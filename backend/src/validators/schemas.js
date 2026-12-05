import { body, param } from 'express-validator';

export const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Please provide a valid email address.'),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ min: 7, max: 20 }).withMessage('Please provide a valid phone number.'),
  body('password')
    .isLength({ min: 8, max: 100 })
    .withMessage('Password must be at least 8 characters long.')
    .matches(/[A-Z]/).withMessage('Password must include at least one uppercase letter.')
    .matches(/[0-9]/).withMessage('Password must include at least one number.'),
];

export const loginValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

export const updateProfileValidator = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters.'),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ min: 7, max: 20 }).withMessage('Valid phone number required.'),
];

export const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  body('newPassword')
    .isLength({ min: 8, max: 100 })
    .withMessage('New password must be at least 8 characters.')
    .matches(/[A-Z]/).withMessage('New password must include an uppercase letter.')
    .matches(/[0-9]/).withMessage('New password must include a number.'),
];

export const addressValidator = [
  body('full_name').trim().isLength({ min: 2, max: 120 }).withMessage('Full name is required.'),
  body('phone').trim().isLength({ min: 7, max: 25 }).withMessage('Phone number is required.'),
  body('address_line1').trim().isLength({ min: 4, max: 255 }).withMessage('Address line 1 is required.'),
  body('address_line2').optional({ values: 'falsy' }).trim().isLength({ max: 255 }),
  body('city').trim().isLength({ min: 2, max: 100 }).withMessage('City is required.'),
  body('state').trim().isLength({ min: 2, max: 100 }).withMessage('State is required.'),
  body('postal_code').trim().isLength({ min: 4, max: 20 }).withMessage('Postal code is required.'),
  body('country').optional().trim().isLength({ min: 2, max: 80 }),
  body('is_default').optional().isBoolean(),
];

export const productValidator = [
  body('category_id').isInt({ min: 1 }).withMessage('Valid category is required.'),
  body('name').trim().isLength({ min: 2, max: 200 }).withMessage('Product name is required.'),
  body('sku').trim().isLength({ min: 2, max: 80 }).withMessage('SKU is required.'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters.'),
  body('price').isFloat({ min: 0.01 }).withMessage('Price must be greater than 0.'),
  body('discount_price')
    .optional({ values: 'null' })
    .custom((val, { req }) => {
      if (val === '' || val === null || val === undefined) return true;
      const num = Number(val);
      if (Number.isNaN(num) || num < 0) throw new Error('Discount price must be a positive number.');
      if (num >= Number(req.body.price)) throw new Error('Discount price must be less than regular price.');
      return true;
    }),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be 0 or greater.'),
];

export const categoryValidator = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Category name is required.'),
  body('description').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }),
  body('display_order').optional().isInt({ min: 0 }),
  body('is_active').optional().isBoolean(),
];

export const cartItemValidator = [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product ID is required.'),
  body('quantity').isInt({ min: 1, max: 20 }).withMessage('Quantity must be between 1 and 20.'),
];

export const orderCreateValidator = [
  body('shipping_name').trim().isLength({ min: 2, max: 120 }).withMessage('Recipient name is required.'),
  body('shipping_email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
  body('shipping_phone').trim().isLength({ min: 7, max: 25 }).withMessage('Valid phone number is required.'),
  body('shipping_address_line1').trim().isLength({ min: 4, max: 255 }).withMessage('Street address is required.'),
  body('shipping_city').trim().isLength({ min: 2, max: 100 }).withMessage('City is required.'),
  body('shipping_state').trim().isLength({ min: 2, max: 100 }).withMessage('State is required.'),
  body('shipping_postal_code').trim().isLength({ min: 4, max: 20 }).withMessage('Postal code is required.'),
  body('items').optional().isArray({ min: 1 }).withMessage('Order items must be a non-empty array.'),
];

export const reviewValidator = [
  param('id').isInt({ min: 1 }),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
  body('title').optional({ values: 'falsy' }).trim().isLength({ max: 150 }),
  body('comment').trim().isLength({ min: 5, max: 1500 }).withMessage('Review comment must be 5-1500 characters.'),
];

export const orderStatusValidator = [
  body('status')
    .isIn(['Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'])
    .withMessage('Invalid order status.'),
  body('tracking_number').optional({ values: 'falsy' }).trim().isLength({ max: 100 }),
];
