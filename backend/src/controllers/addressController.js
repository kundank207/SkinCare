import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';

export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await query(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
    [req.user.id]
  );
  res.json({ success: true, addresses });
});

export const createAddress = asyncHandler(async (req, res) => {
  const { full_name, phone, address_line1, address_line2, city, state, postal_code, country = 'India', is_default = false } = req.body;

  if (is_default) {
    await query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
  }

  const result = await query(
    `INSERT INTO addresses (user_id, full_name, phone, address_line1, address_line2, city, state, postal_code, country, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, full_name, phone, address_line1, address_line2 || null, city, state, postal_code, country, is_default ? 1 : 0]
  );

  const [address] = await query('SELECT * FROM addresses WHERE id = ?', [result.insertId]);
  res.status(201).json({ success: true, address });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT id FROM addresses WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!existing.length) throw new ApiError(404, 'Address not found.');

  const { full_name, phone, address_line1, address_line2, city, state, postal_code, country = 'India', is_default = false } = req.body;
  if (is_default) {
    await query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
  }

  await query(
    `UPDATE addresses
     SET full_name = ?, phone = ?, address_line1 = ?, address_line2 = ?, city = ?, state = ?, postal_code = ?, country = ?, is_default = ?
     WHERE id = ? AND user_id = ?`,
    [full_name, phone, address_line1, address_line2 || null, city, state, postal_code, country, is_default ? 1 : 0, id, req.user.id]
  );

  const [address] = await query('SELECT * FROM addresses WHERE id = ?', [id]);
  res.json({ success: true, address });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM addresses WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!result.affectedRows) throw new ApiError(404, 'Address not found.');
  res.json({ success: true, message: 'Address deleted.' });
});
