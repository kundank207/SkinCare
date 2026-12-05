import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../controllers/categoryController.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { categoryValidator } from '../validators/schemas.js';

const router = Router();

router.get('/', optionalAuth, listCategories);
router.post('/', authenticate, requireRole('admin'), categoryValidator, validateRequest, createCategory);
router.put('/:id', authenticate, requireRole('admin'), categoryValidator, validateRequest, updateCategory);
router.delete('/:id', authenticate, requireRole('admin'), deleteCategory);

export default router;
