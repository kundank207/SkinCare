# OliveCris REST API Documentation

Base URL: `http://localhost:5000/api` (or `https://api.yourdomain.com/api` in production)  
Authentication: HTTP-only cookie (`olivecris_token`) containing a signed JWT.

## 1. Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new **customer** account |
| POST | `/auth/login` | Public | Sign in (sets HTTP-only cookie) |
| POST | `/auth/admin/login` | Public | Owner/Admin sign in (`role === 'admin'`) |
| POST | `/auth/logout` | Public | Clear auth cookie |
| GET | `/auth/me` | Authenticated | Get current logged-in user |
| PUT | `/auth/profile` | Authenticated | Update name & phone |
| PUT | `/auth/password` | Authenticated | Change password |

## 2. Products & Categories
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/categories` | Public | List active categories (`?all=true` for admin) |
| POST | `/categories` | Admin | Create category |
| PUT | `/categories/:id` | Admin | Update category |
| DELETE | `/categories/:id` | Admin | Delete category |
| GET | `/products` | Public | List products (`category`, `search`, `minPrice`, `maxPrice`, `featured`, `bestSeller`, `sort`, `page`, `limit`) |
| GET | `/products/:idOrSlug` | Public | Get product details + image gallery |
| POST | `/products` | Admin | Create product |
| PUT | `/products/:id` | Admin | Update product |
| PATCH | `/products/:id/publish` | Admin | Toggle publish/unpublish |
| DELETE | `/products/:id` | Admin | Delete product (soft-unpublishes if referenced in orders) |
| POST | `/products/:id/images` | Admin | Upload up to 8 product images (`multipart/form-data`, field `images`) |
| DELETE | `/products/:id/images/:imageId` | Admin | Delete product image |
| GET | `/products/:id/reviews` | Public | List approved product reviews |
| POST | `/products/:id/reviews` | Customer | Create or update product review |

## 3. Cart, Wishlist & Addresses
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/cart` | Customer | Get cart items, subtotal, shipping, total |
| POST | `/cart/items` | Customer | Add item (`product_id`, `quantity`) |
| PUT | `/cart/items/:itemId` | Customer | Update quantity |
| DELETE | `/cart/items/:itemId` | Customer | Remove item |
| DELETE | `/cart` | Customer | Clear cart |
| GET | `/customer/wishlist` | Customer | Get saved wishlist products |
| POST | `/customer/wishlist/toggle` | Customer | Toggle product in wishlist |
| DELETE | `/customer/wishlist/:productId` | Customer | Remove from wishlist |
| GET | `/customer/addresses` | Customer | List saved shipping addresses |
| POST | `/customer/addresses` | Customer | Add shipping address |
| PUT | `/customer/addresses/:id` | Customer | Update address |
| DELETE | `/customer/addresses/:id` | Customer | Delete address |

## 4. Orders & Razorpay Payments
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/orders` | Customer | Create `Pending` order & Razorpay order intent |
| GET | `/orders/my` | Customer | List customer order history |
| GET | `/orders/:orderNumber` | Owner/Admin | Get order & payment details |
| GET | `/orders/track` | Public/Auth | Track order (`?orderNumber=...&email=...`) |
| POST | `/payments/verify` | Customer | Verify Razorpay HMAC-SHA256 signature & mark order `Paid` |
| POST | `/payments/failed` | Customer | Record failed/cancelled payment |
| POST | `/payments/webhook` | Razorpay | Webhook endpoint (`x-razorpay-signature` verified) |

## 5. Admin Management & Analytics
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/admin/analytics` | Admin | Revenue, orders, customers, products, daily trend, top products (`startDate`, `endDate`) |
| GET | `/admin/reports` | Admin | Sales breakdown & order report (`startDate`, `endDate`) |
| GET | `/admin/orders` | Admin | List all orders with status/search filters |
| PATCH | `/admin/orders/:id/status` | Admin | Update order status & tracking number |
| GET | `/admin/customers` | Admin | List customers with order count & lifetime spend |
| GET | `/banners` | Public | List active banners (`?all=true` for admin) |
| POST | `/admin/banners` | Admin | Create banner (`multipart/form-data` or URL) |
| PUT | `/admin/banners/:id` | Admin | Update banner |
| DELETE | `/admin/banners/:id` | Admin | Delete banner |
| POST | `/newsletter` | Public | Subscribe email to OliveCris journal |
