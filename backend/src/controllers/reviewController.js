import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';

export const getProductReviews = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const reviews = await query(
    `SELECT r.id, r.rating, r.title, r.comment, r.is_verified_purchase, r.created_at, u.name AS author_name
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.product_id = ? AND r.is_approved = 1
     ORDER BY r.created_at DESC`,
    [id]
  );
  res.json({ success: true, reviews });
});

export const createOrUpdateReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { rating, title, comment } = req.body;

  const prod = await query('SELECT id FROM products WHERE id = ? AND is_published = 1', [id]);
  if (!prod.length) throw new ApiError(404, 'Product not found.');

  const verifiedOrder = await query(
    `SELECT o.id FROM orders o
     JOIN order_items oi ON oi.order_id = o.id
     WHERE o.user_id = ? AND oi.product_id = ? AND o.payment_status = 'Paid'
     LIMIT 1`,
    [req.user.id, id]
  );

  const isVerified = verifiedOrder.length ? 1 : 0;

  await query(
    `INSERT INTO reviews (product_id, user_id, rating, title, comment, is_verified_purchase, is_approved)
     VALUES (?, ?, ?, ?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating), title = VALUES(title), comment = VALUES(comment), is_verified_purchase = VALUES(is_verified_purchase)`,
    [id, req.user.id, Number(rating), title || null, comment, isVerified]
  );

  res.status(201).json({ success: true, message: 'Thank you for your review!' });
});
