import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';
import { calculateShippingFee } from '../services/orderService.js';

async function getOrCreateCartId(userId) {
  const existing = await query('SELECT id FROM carts WHERE user_id = ? LIMIT 1', [userId]);
  if (existing.length) return existing[0].id;
  const res = await query('INSERT INTO carts (user_id) VALUES (?)', [userId]);
  return res.insertId;
}

async function buildCartResponse(userId) {
  const cartId = await getOrCreateCartId(userId);
  const items = await query(
    `SELECT ci.id, ci.product_id, ci.quantity,
            p.name, p.slug, p.sku, p.price, p.discount_price, p.stock, p.size_label, p.is_published,
            (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, display_order ASC LIMIT 1) AS image_url
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ?
     ORDER BY ci.created_at DESC`,
    [cartId]
  );

  let subtotal = 0;
  const formatted = items.map((item) => {
    const unitPrice = item.discount_price !== null ? Number(item.discount_price) : Number(item.price);
    const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;
    return {
      ...item,
      unit_price: unitPrice,
      line_total: lineTotal,
      image_url: item.image_url || '/images/collection-skincare.jpg',
    };
  });

  subtotal = Number(subtotal.toFixed(2));
  const shippingFee = formatted.length ? calculateShippingFee(subtotal) : 0;
  const total = Number((subtotal + shippingFee).toFixed(2));

  return {
    items: formatted,
    subtotal,
    shippingFee,
    total,
    itemCount: formatted.reduce((sum, i) => sum + i.quantity, 0),
  };
}

export const getCart = asyncHandler(async (req, res) => {
  const cart = await buildCartResponse(req.user.id);
  res.json({ success: true, ...cart });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { product_id, quantity } = req.body;
  const prod = await query('SELECT id, stock, is_published FROM products WHERE id = ? LIMIT 1', [product_id]);
  if (!prod.length || !prod[0].is_published) {
    throw new ApiError(404, 'Product not found.');
  }

  const cartId = await getOrCreateCartId(req.user.id);
  const existing = await query('SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?', [
    cartId,
    product_id,
  ]);

  const newQty = existing.length ? existing[0].quantity + Number(quantity) : Number(quantity);
  if (newQty > prod[0].stock) {
    throw new ApiError(409, `Only ${prod[0].stock} unit(s) available in stock.`);
  }

  if (existing.length) {
    await query('UPDATE cart_items SET quantity = ? WHERE id = ?', [newQty, existing[0].id]);
  } else {
    await query('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)', [
      cartId,
      product_id,
      newQty,
    ]);
  }

  const cart = await buildCartResponse(req.user.id);
  res.json({ success: true, ...cart });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const { quantity } = req.body;

  const rows = await query(
    `SELECT ci.id, ci.product_id, p.stock
     FROM cart_items ci
     JOIN carts c ON c.id = ci.cart_id
     JOIN products p ON p.id = ci.product_id
     WHERE ci.id = ? AND c.user_id = ? LIMIT 1`,
    [itemId, req.user.id]
  );

  if (!rows.length) {
    throw new ApiError(404, 'Cart item not found.');
  }

  if (Number(quantity) <= 0) {
    await query('DELETE FROM cart_items WHERE id = ?', [itemId]);
  } else {
    if (Number(quantity) > rows[0].stock) {
      throw new ApiError(409, `Only ${rows[0].stock} unit(s) available in stock.`);
    }
    await query('UPDATE cart_items SET quantity = ? WHERE id = ?', [Number(quantity), itemId]);
  }

  const cart = await buildCartResponse(req.user.id);
  res.json({ success: true, ...cart });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  await query(
    `DELETE ci FROM cart_items ci
     JOIN carts c ON c.id = ci.cart_id
     WHERE ci.id = ? AND c.user_id = ?`,
    [itemId, req.user.id]
  );
  const cart = await buildCartResponse(req.user.id);
  res.json({ success: true, ...cart });
});

export const clearCart = asyncHandler(async (req, res) => {
  await query(
    `DELETE ci FROM cart_items ci
     JOIN carts c ON c.id = ci.cart_id
     WHERE c.user_id = ?`,
    [req.user.id]
  );
  res.json({ success: true, items: [], subtotal: 0, shippingFee: 0, total: 0, itemCount: 0 });
});
