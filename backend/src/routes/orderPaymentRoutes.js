import { Router } from 'express';
import {
  adminListOrders,
  adminUpdateOrderStatus,
  createOrderAndRazorpayIntent,
  getMyOrders,
  getOrderDetails,
  trackOrder,
} from '../controllers/orderController.js';
import {
  handleRazorpayWebhook,
  markPaymentFailed,
  verifyPayment,
} from '../controllers/paymentController.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { orderCreateValidator, orderStatusValidator } from '../validators/schemas.js';

const router = Router();

// Public/optional-auth order tracking
router.get('/orders/track', optionalAuth, trackOrder);

// Razorpay webhook (no auth cookie - verified via HMAC signature)
router.post('/payments/webhook', handleRazorpayWebhook);

// Authenticated customer order & payment endpoints
router.post('/orders', authenticate, orderCreateValidator, validateRequest, createOrderAndRazorpayIntent);
router.get('/orders/my', authenticate, getMyOrders);
router.get('/orders/:orderNumber', authenticate, getOrderDetails);

router.post('/payments/verify', authenticate, verifyPayment);
router.post('/payments/failed', authenticate, markPaymentFailed);

// Admin order management
router.get('/admin/orders', authenticate, requireRole('admin'), adminListOrders);
router.patch(
  '/admin/orders/:id/status',
  authenticate,
  requireRole('admin'),
  orderStatusValidator,
  validateRequest,
  adminUpdateOrderStatus
);

export default router;
