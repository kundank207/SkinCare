import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const items = await query(
    `SELECT w.id AS wishlist_id, w.created_at AS added_at,
            p.id, p.name, p.slug, p.price, p.discount_price, p.stock, p.size_label, p.short_description,
            c.name AS category_name,
            (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, display_order ASC LIMIT 1) AS primary_image
     FROM wishlists w
     JOIN products p ON p.id = w.product_id
     JOIN categories c ON c.id = p.category_id
     WHERE w.user_id = ? AND p.is_published = 1
     ORDER BY w.created_at DESC`,
    [req.user.id]
  );

  res.json({
    success: true,
    items: items.map((i) => ({ ...i, primary_image: i.primary_image || '/images/collection-skincare.jpg' })),
  });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { product_id } = req.body;
  const prod = await query('SELECT id FROM products WHERE id = ? AND is_published = 1', [product_id]);
  if (!prod.length) throw new ApiError(404, 'Product not found.');

  const existing = await query('SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?', [
    req.user.id,
    product_id,
  ]);

  let wishlisted = false;
  if (existing.length) {
    await query('DELETE FROM wishlists WHERE id = ?', [existing[0].id]);
  } else {
    await query('INSERT INTO wishlists (user_id, product_id) VALUES (?, ?)', [req.user.id, product_id]);
    wishlisted = true;
  }

  res.json({ success: true, wishlisted });
});

export const removeWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  await query('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
  res.json({ success: true, message: 'Removed from wishlist.' });
});
