import crypto from 'node:crypto';
import { withTransaction } from '../config/db.js';
import { ApiError } from '../utils/helpers.js';

const FREE_SHIPPING_THRESHOLD = 1499;
const STANDARD_SHIPPING_FEE = 99;

export function calculateShippingFee(subtotal) {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `OLV-${datePart}-${randPart}`;
}

/**
 * Creates a Pending order inside a transaction from either explicit items (Buy Now)
 * or the user's database cart. Validates live stock & pricing on the server.
 */
export async function createPendingOrder(userId, shippingPayload, explicitItems = null) {
  return withTransaction(async (conn) => {
    let requestedItems = explicitItems;

    if (!requestedItems || !requestedItems.length) {
      const [cartRows] = await conn.execute(
        `SELECT ci.product_id, ci.quantity
         FROM carts c
         JOIN cart_items ci ON ci.cart_id = c.id
         WHERE c.user_id = ?`,
        [userId]
      );
      requestedItems = cartRows;
    }

    if (!requestedItems || !requestedItems.length) {
      throw new ApiError(400, 'Your cart is empty. Add items before checking out.');
    }

    const orderItemsData = [];
    let subtotal = 0;

    for (const item of requestedItems) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);
      if (!productId || !quantity || quantity < 1) {
        throw new ApiError(400, 'Invalid item quantity.');
      }

      const [prodRows] = await conn.execute(
        `SELECT p.id, p.name, p.sku, p.price, p.discount_price, p.stock, p.is_published,
                (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, display_order ASC LIMIT 1) AS image_url
         FROM products p
         WHERE p.id = ? FOR UPDATE`,
        [productId]
      );

      if (!prodRows.length || !prodRows[0].is_published) {
        throw new ApiError(404, 'One or more products are no longer available.');
      }

      const product = prodRows[0];
      if (product.stock < quantity) {
        throw new ApiError(409, `Insufficient stock for "${product.name}". Available: ${product.stock}.`);
      }

      const unitPrice = product.discount_price !== null ? Number(product.discount_price) : Number(product.price);
      const totalPrice = Number((unitPrice * quantity).toFixed(2));
      subtotal += totalPrice;

      orderItemsData.push({
        product_id: product.id,
        product_name: product.name,
        product_sku: product.sku,
        product_image: product.image_url || null,
        unit_price: unitPrice,
        quantity,
        total_price: totalPrice,
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    const shippingFee = calculateShippingFee(subtotal);
    const totalAmount = Number((subtotal + shippingFee).toFixed(2));
    const orderNumber = generateOrderNumber();

    const [orderResult] = await conn.execute(
      `INSERT INTO orders (
        order_number, user_id, shipping_name, shipping_email, shipping_phone,
        shipping_address_line1, shipping_address_line2, shipping_city,
        shipping_state, shipping_postal_code, shipping_country,
        subtotal, shipping_fee, discount_amount, total_amount,
        status, payment_status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'Pending', 'Pending', ?)`,
      [
        orderNumber,
        userId,
        shippingPayload.shipping_name,
        shippingPayload.shipping_email,
        shippingPayload.shipping_phone,
        shippingPayload.shipping_address_line1,
        shippingPayload.shipping_address_line2 || null,
        shippingPayload.shipping_city,
        shippingPayload.shipping_state,
        shippingPayload.shipping_postal_code,
        shippingPayload.shipping_country || 'India',
        subtotal,
        shippingFee,
        totalAmount,
        shippingPayload.notes || null,
      ]
    );

    const orderId = orderResult.insertId;

    for (const oi of orderItemsData) {
      await conn.execute(
        `INSERT INTO order_items (
          order_id, product_id, product_name, product_sku, product_image, unit_price, quantity, total_price
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, oi.product_id, oi.product_name, oi.product_sku, oi.product_image, oi.unit_price, oi.quantity, oi.total_price]
      );
    }

    return {
      orderId,
      orderNumber,
      subtotal,
      shippingFee,
      totalAmount,
      items: orderItemsData,
    };
  });
}

/**
 * Marks an order as Paid atomically, decrements product stock, records payment details,
 * and clears the user's cart if applicable. Prevents duplicate order processing.
 */
export async function markOrderAsPaid({
  orderId,
  userId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  method = null,
  webhookVerified = false,
  rawPayload = null,
}) {
  return withTransaction(async (conn) => {
    const [orderRows] = await conn.execute(
      'SELECT id, user_id, order_number, total_amount, status, payment_status FROM orders WHERE id = ? FOR UPDATE',
      [orderId]
    );

    if (!orderRows.length) {
      throw new ApiError(404, 'Order not found.');
    }

    const order = orderRows[0];
    if (userId && order.user_id !== userId) {
      throw new ApiError(403, 'Unauthorized order access.');
    }

    // Idempotency guard: prevent duplicate stock deduction or payment processing
    if (order.payment_status === 'Paid') {
      return { alreadyProcessed: true, order };
    }

    const [items] = await conn.execute(
      'SELECT product_id, quantity FROM order_items WHERE order_id = ?',
      [orderId]
    );

    for (const item of items) {
      const [updateRes] = await conn.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
        [item.quantity, item.product_id, item.quantity]
      );
      if (updateRes.affectedRows === 0) {
        throw new ApiError(409, 'Product went out of stock during payment processing.');
      }
    }

    await conn.execute(
      `UPDATE orders SET status = 'Paid', payment_status = 'Paid' WHERE id = ?`,
      [orderId]
    );

    await conn.execute(
      `UPDATE payments
       SET razorpay_payment_id = COALESCE(?, razorpay_payment_id),
           razorpay_signature = COALESCE(?, razorpay_signature),
           status = 'captured',
           method = COALESCE(?, method),
           webhook_verified = CASE WHEN ? = 1 THEN 1 ELSE webhook_verified END,
           raw_payload = COALESCE(?, raw_payload)
       WHERE order_id = ? AND razorpay_order_id = ?`,
      [
        razorpayPaymentId || null,
        razorpaySignature || null,
        method,
        webhookVerified ? 1 : 0,
        rawPayload ? JSON.stringify(rawPayload) : null,
        orderId,
        razorpayOrderId,
      ]
    );

    // Clear user's cart after successful payment
    await conn.execute(
      `DELETE ci FROM cart_items ci
       JOIN carts c ON c.id = ci.cart_id
       WHERE c.user_id = ?`,
      [order.user_id]
    );

    return { alreadyProcessed: false, order: { ...order, status: 'Paid', payment_status: 'Paid' } };
  });
}
