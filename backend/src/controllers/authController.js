import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../utils/jwt.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;

  const existing = await query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
  if (existing.length) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  // Single-brand rule: public registration ALWAYS creates a 'customer' account.
  const result = await query(
    `INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'customer')`,
    [name, email, phone || null, passwordHash]
  );

  const user = { id: result.insertId, name, email, phone: phone || null, role: 'customer' };
  const token = signAuthToken({ id: user.id, role: user.role });
  setAuthCookie(res, token);

  res.status(201).json({ success: true, user });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const rows = await query(
    'SELECT id, name, email, phone, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  if (!rows.length) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const userRecord = rows[0];
  if (!userRecord.is_active) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact support.');
  }

  const isMatch = await bcrypt.compare(password, userRecord.password_hash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signAuthToken({ id: userRecord.id, role: userRecord.role });
  setAuthCookie(res, token);

  res.json({
    success: true,
    user: {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      phone: userRecord.phone,
      role: userRecord.role,
    },
  });
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const rows = await query(
    `SELECT id, name, email, phone, password_hash, role, is_active
     FROM users WHERE email = ? AND role = 'admin' LIMIT 1`,
    [email]
  );

  if (!rows.length) {
    throw new ApiError(401, 'Invalid administrator credentials.');
  }

  const admin = rows[0];
  if (!admin.is_active) {
    throw new ApiError(403, 'Administrator account is inactive.');
  }

  const isMatch = await bcrypt.compare(password, admin.password_hash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid administrator credentials.');
  }

  const token = signAuthToken({ id: admin.id, role: 'admin' });
  setAuthCookie(res, token);

  res.json({
    success: true,
    user: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      phone: admin.phone,
      role: admin.role,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out successfully.' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  await query('UPDATE users SET name = ?, phone = ? WHERE id = ?', [name, phone || null, req.user.id]);
  const updated = await query('SELECT id, name, email, phone, role FROM users WHERE id = ?', [req.user.id]);
  res.json({ success: true, user: updated[0] });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const rows = await query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
  if (!rows.length) {
    throw new ApiError(404, 'User not found.');
  }

  const valid = await bcrypt.compare(currentPassword, rows[0].password_hash);
  if (!valid) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, req.user.id]);
  res.json({ success: true, message: 'Password updated successfully.' });
});
