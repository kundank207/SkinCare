import { Router } from 'express';
import { getWishlist, removeWishlistItem, toggleWishlist } from '../controllers/wishlistController.js';
import { createAddress, deleteAddress, listAddresses, updateAddress } from '../controllers/addressController.js';
import { authenticate } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { addressValidator } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

// Wishlist
router.get('/wishlist', getWishlist);
router.post('/wishlist/toggle', toggleWishlist);
router.delete('/wishlist/:productId', removeWishlistItem);

// Addresses
router.get('/addresses', listAddresses);
router.post('/addresses', addressValidator, validateRequest, createAddress);
router.put('/addresses/:id', addressValidator, validateRequest, updateAddress);
router.delete('/addresses/:id', deleteAddress);

export default router;
