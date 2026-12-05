import { Router } from 'express';
import {
  getDashboardAnalytics,
  getSalesReport,
  listCustomers,
  subscribeNewsletter,
} from '../controllers/adminController.js';
import {
  createBanner,
  deleteBanner,
  listBanners,
  updateBanner,
} from '../controllers/bannerController.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';
import { setUploadFolder, uploadImage } from '../middleware/upload.js';

const router = Router();

// Public storefront endpoints
router.get('/banners', optionalAuth, listBanners);
router.post('/newsletter', subscribeNewsletter);

// Admin-only endpoints
router.get('/admin/analytics', authenticate, requireRole('admin'), getDashboardAnalytics);
router.get('/admin/reports', authenticate, requireRole('admin'), getSalesReport);
router.get('/admin/customers', authenticate, requireRole('admin'), listCustomers);

router.post(
  '/admin/banners',
  authenticate,
  requireRole('admin'),
  setUploadFolder('banners'),
  uploadImage.single('image'),
  createBanner
);
router.put(
  '/admin/banners/:id',
  authenticate,
  requireRole('admin'),
  setUploadFolder('banners'),
  uploadImage.single('image'),
  updateBanner
);
router.delete('/admin/banners/:id', authenticate, requireRole('admin'), deleteBanner);

export default router;
