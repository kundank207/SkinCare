import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';
import { createPendingOrder } from '../services/orderService.js';
import { createRazorpayOrder } from '../services/razorpayService.js';

export const createOrderAndRazorpayIntent = asyncHandler(async (req, res) => {
  const {
    shipping_name,
    shipping_email,
    shipping_phone,
    shipping_address_line1,
    shipping_address_line2,
    shipping_city,
    shipping_state,
    shipping_postal_code,
    shipping_country,
    notes,
    items,
  } = req.body;

  const orderData = await createPendingOrder(
    req.user.id,
    {
      shipping_name,
      shipping_email,
      shipping_phone,
      shipping_address_line1,
      shipping_address_line2,
      shipping_city,
      shipping_state,
      shipping_postal_code,
      shipping_country,
      notes,
    },
    items || null
  );

  let rzpOrder;
  try {
    rzpOrder = await createRazorpayOrder({
      amountInInr: orderData.totalAmount,
      receipt: orderData.orderNumber,
      notes: {
        order_id: String(orderData.orderId),
        order_number: orderData.orderNumber,
        user_id: String(req.user.id),
      },
    });
  } catch (err) {
    // Mark order as Failed if Razorpay order creation fails
    await query(`UPDATE orders SET payment_status = 'Failed' WHERE id = ?`, [orderData.orderId]);
    throw new ApiError(502, `Unable to initiate Razorpay payment: ${err.message}`);
  }

  await query(
    `INSERT INTO payments (order_id, user_id, razorpay_order_id, amount, currency, status)
     VALUES (?, ?, ?, ?, 'INR', 'created')`,
    [orderData.orderId, req.user.id, rzpOrder.id, orderData.totalAmount]
  );

  res.status(201).json({
    success: true,
    order: {
      id: orderData.orderId,
      order_number: orderData.orderNumber,
      subtotal: orderData.subtotal,
      shipping_fee: orderData.shippingFee,
      total_amount: orderData.totalAmount,
      items: orderData.items,
    },
    razorpay: {
      key_id: env.razorpay.keyId,
      order_id: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
    },
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await query(
    `SELECT o.*,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
     FROM orders o
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [req.user.id]
  );

  for (const order of orders) {
    order.items = await query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
  }

  res.json({ success: true, orders });
});

export const getOrderDetails = asyncHandler(async (req, res) => {
  const { orderNumber } = req.params;
  const rows = await query('SELECT * FROM orders WHERE order_number = ? LIMIT 1', [orderNumber]);
  if (!rows.length) {
    throw new ApiError(404, 'Order not found.');
  }
  const order = rows[0];
  if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
    throw new ApiError(403, 'Unauthorized to view this order.');
  }

  order.items = await query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
  order.payment = (
    await query(
      'SELECT razorpay_order_id, razorpay_payment_id, amount, currency, status, method, failure_reason, created_at FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1',
      [order.id]
    )
  )[0] || null;

  res.json({ success: true, order });
});

export const trackOrder = asyncHandler(async (req, res) => {
  const { orderNumber, email } = req.query;
  if (!orderNumber) {
    throw new ApiError(400, 'Order number is required.');
  }

  const rows = await query(
    `SELECT id, order_number, user_id, shipping_name, shipping_email, shipping_city, shipping_state,
            total_amount, status, payment_status, tracking_number, created_at, updated_at
     FROM orders WHERE order_number = ? LIMIT 1`,
    [String(orderNumber).trim()]
  );

  if (!rows.length) {
    throw new ApiError(404, 'No order found with that order number.');
  }

  const order = rows[0];
  const isOwner = req.user && (req.user.id === order.user_id || req.user.role === 'admin');
  const emailMatches = email && order.shipping_email.toLowerCase() === String(email).trim().toLowerCase();

  if (!isOwner && !emailMatches) {
    throw new ApiError(403, 'Please provide the matching order email address to track this order.');
  }

  order.items = await query(
    'SELECT product_name, product_image, quantity, unit_price, total_price FROM order_items WHERE order_id = ?',
    [order.id]
  );
  delete order.shipping_email;
  delete order.user_id;

  res.json({ success: true, order });
});

export const adminListOrders = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    conditions.push('o.status = ?');
    params.push(status);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(o.order_number LIKE ? OR o.shipping_name LIKE ? OR o.shipping_email LIKE ?)');
    params.push(term, term, term);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const offset = (pageNum - 1) * limitNum;

  const countRows = await query(`SELECT COUNT(*) AS total FROM orders o ${whereClause}`, params);
  const orders = await query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ${whereClause}
     ORDER BY o.created_at DESC
     LIMIT ${limitNum} OFFSET ${offset}`,
    params
  );

  for (const order of orders) {
    order.items = await query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
  }

  res.json({
    success: true,
    orders,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: countRows[0].total,
      totalPages: Math.ceil(countRows[0].total / limitNum) || 1,
    },
  });
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, tracking_number } = req.body;

  const existing = await query('SELECT id, payment_status FROM orders WHERE id = ?', [id]);
  if (!existing.length) {
    throw new ApiError(404, 'Order not found.');
  }

  await query(
    `UPDATE orders
     SET status = ?, tracking_number = COALESCE(?, tracking_number)
     WHERE id = ?`,
    [status, tracking_number || null, id]
  );

  const [updated] = await query('SELECT * FROM orders WHERE id = ?', [id]);
  res.json({ success: true, order: updated });
});
