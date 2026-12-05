import { Router } from 'express';
import {
  adminLogin,
  changePassword,
  getMe,
  login,
  logout,
  register,
  updateProfile,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validate.js';
import {
  changePasswordValidator,
  loginValidator,
  registerValidator,
  updateProfileValidator,
} from '../validators/schemas.js';

const router = Router();

router.post('/register', authLimiter, registerValidator, validateRequest, register);
router.post('/login', authLimiter, loginValidator, validateRequest, login);
router.post('/admin/login', authLimiter, loginValidator, validateRequest, adminLogin);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfileValidator, validateRequest, updateProfile);
router.put('/password', authenticate, changePasswordValidator, validateRequest, changePassword);

export default router;
