import { query } from '../config/db.js';
import { ApiError, asyncHandler, slugify } from '../utils/helpers.js';

export const listCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === 'true' && req.user?.role === 'admin';
  const where = includeInactive ? '' : 'WHERE c.is_active = 1';

  const categories = await query(
    `SELECT c.*,
            (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_published = 1) AS product_count
     FROM categories c
     ${where}
     ORDER BY c.display_order ASC, c.name ASC`
  );
  res.json({ success: true, categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image_url, display_order = 0, is_active = true } = req.body;
  const slug = slugify(name);

  const existing = await query('SELECT id FROM categories WHERE slug = ? OR name = ? LIMIT 1', [slug, name]);
  if (existing.length) {
    throw new ApiError(409, 'Category with this name already exists.');
  }

  const result = await query(
    `INSERT INTO categories (name, slug, description, image_url, display_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, slug, description || null, image_url || null, Number(display_order), is_active ? 1 : 0]
  );

  const [category] = await query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, image_url, display_order = 0, is_active = true } = req.body;
  const slug = slugify(name);

  const existing = await query('SELECT id FROM categories WHERE id = ?', [id]);
  if (!existing.length) {
    throw new ApiError(404, 'Category not found.');
  }

  await query(
    `UPDATE categories
     SET name = ?, slug = ?, description = ?, image_url = ?, display_order = ?, is_active = ?
     WHERE id = ?`,
    [name, slug, description || null, image_url || null, Number(display_order), is_active ? 1 : 0, id]
  );

  const [category] = await query('SELECT * FROM categories WHERE id = ?', [id]);
  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const products = await query('SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?', [id]);
  if (products[0].cnt > 0) {
    throw new ApiError(409, 'Cannot delete category with assigned products. Reassign or remove products first.');
  }
  const result = await query('DELETE FROM categories WHERE id = ?', [id]);
  if (!result.affectedRows) {
    throw new ApiError(404, 'Category not found.');
  }
  res.json({ success: true, message: 'Category deleted.' });
});
