import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';

export const listBanners = asyncHandler(async (req, res) => {
  const isAdmin = req.query.all === 'true' && req.user?.role === 'admin';
  const where = isAdmin ? '' : 'WHERE is_active = 1';
  const banners = await query(
    `SELECT * FROM banners ${where} ORDER BY placement ASC, display_order ASC, id DESC`
  );
  res.json({ success: true, banners });
});

export const createBanner = asyncHandler(async (req, res) => {
  const { title, subtitle, cta_text, cta_link, placement = 'hero', display_order = 0, is_active = true } = req.body;
  let imageUrl = req.body.image_url;

  if (req.file) {
    imageUrl = `${env.storage.publicApiUrl}/uploads/banners/${req.file.filename}`;
  }

  if (!imageUrl) {
    throw new ApiError(400, 'Banner image is required.');
  }

  const result = await query(
    `INSERT INTO banners (title, subtitle, cta_text, cta_link, image_url, placement, display_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, subtitle || null, cta_text || null, cta_link || '/shop', imageUrl, placement, Number(display_order), is_active === 'false' || is_active === false ? 0 : 1]
  );

  const [banner] = await query('SELECT * FROM banners WHERE id = ?', [result.insertId]);
  res.status(201).json({ success: true, banner });
});

export const updateBanner = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT * FROM banners WHERE id = ?', [id]);
  if (!existing.length) throw new ApiError(404, 'Banner not found.');

  const { title, subtitle, cta_text, cta_link, placement = 'hero', display_order = 0, is_active = true } = req.body;
  let imageUrl = req.body.image_url || existing[0].image_url;
  if (req.file) {
    imageUrl = `${env.storage.publicApiUrl}/uploads/banners/${req.file.filename}`;
  }

  await query(
    `UPDATE banners
     SET title = ?, subtitle = ?, cta_text = ?, cta_link = ?, image_url = ?, placement = ?, display_order = ?, is_active = ?
     WHERE id = ?`,
    [title, subtitle || null, cta_text || null, cta_link || '/shop', imageUrl, placement, Number(display_order), is_active === 'false' || is_active === false ? 0 : 1, id]
  );

  const [banner] = await query('SELECT * FROM banners WHERE id = ?', [id]);
  res.json({ success: true, banner });
});

export const deleteBanner = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM banners WHERE id = ?', [id]);
  if (!result.affectedRows) throw new ApiError(404, 'Banner not found.');
  res.json({ success: true, message: 'Banner deleted.' });
});
