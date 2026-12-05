import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  deleteProductImage,
  getProduct,
  listProducts,
  togglePublishProduct,
  updateProduct,
  uploadProductImages,
} from '../controllers/productController.js';
import { createOrUpdateReview, getProductReviews } from '../controllers/reviewController.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';
import { setUploadFolder, uploadImage } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validate.js';
import { productValidator, reviewValidator } from '../validators/schemas.js';

const router = Router();

router.get('/', optionalAuth, listProducts);
router.get('/:idOrSlug', optionalAuth, getProduct);
router.get('/:id/reviews', getProductReviews);
router.post('/:id/reviews', authenticate, reviewValidator, validateRequest, createOrUpdateReview);

// Admin Product CRUD
router.post('/', authenticate, requireRole('admin'), productValidator, validateRequest, createProduct);
router.put('/:id', authenticate, requireRole('admin'), productValidator, validateRequest, updateProduct);
router.patch('/:id/publish', authenticate, requireRole('admin'), togglePublishProduct);
router.delete('/:id', authenticate, requireRole('admin'), deleteProduct);
router.post(
  '/:id/images',
  authenticate,
  requireRole('admin'),
  setUploadFolder('products'),
  uploadImage.array('images', 8),
  uploadProductImages
);
router.delete('/:id/images/:imageId', authenticate, requireRole('admin'), deleteProductImage);

export default router;
