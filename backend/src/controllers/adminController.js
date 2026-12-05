import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';

export const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const dateConditions = ["payment_status = 'Paid'"];
  const dateParams = [];
  if (startDate) {
    dateConditions.push('DATE(created_at) >= ?');
    dateParams.push(startDate);
  }
  if (endDate) {
    dateConditions.push('DATE(created_at) <= ?');
    dateParams.push(endDate);
  }
  const paidWhere = `WHERE ${dateConditions.join(' AND ')}`;

  const [revRow] = await query(
    `SELECT COALESCE(SUM(total_amount), 0) AS total_revenue, COUNT(*) AS paid_orders FROM orders ${paidWhere}`,
    dateParams
  );
  const [allOrdersRow] = await query('SELECT COUNT(*) AS total_orders FROM orders');
  const [customersRow] = await query("SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'");
  const [productsRow] = await query('SELECT COUNT(*) AS total_products FROM products');
  const [lowStockRow] = await query('SELECT COUNT(*) AS low_stock_count FROM products WHERE stock <= 10 AND is_published = 1');

  const recentOrders = await query(
    `SELECT o.id, o.order_number, o.shipping_name, o.total_amount, o.status, o.payment_status, o.created_at
     FROM orders o
     ORDER BY o.created_at DESC
     LIMIT 8`
  );

  const revenueByDay = await query(
    `SELECT DATE(created_at) AS date, COALESCE(SUM(total_amount), 0) AS revenue, COUNT(*) AS orders
     FROM orders
     ${paidWhere}
     GROUP BY DATE(created_at)
     ORDER BY date DESC
     LIMIT 14`,
    dateParams
  );

  const topProducts = await query(
    `SELECT oi.product_id, oi.product_name, SUM(oi.quantity) AS units_sold, SUM(oi.total_price) AS revenue
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE o.payment_status = 'Paid'
     GROUP BY oi.product_id, oi.product_name
     ORDER BY units_sold DESC
     LIMIT 5`
  );

  res.json({
    success: true,
    metrics: {
      totalRevenue: Number(revRow.total_revenue || 0),
      paidOrders: Number(revRow.paid_orders || 0),
      totalOrders: Number(allOrdersRow.total_orders || 0),
      totalCustomers: Number(customersRow.total_customers || 0),
      totalProducts: Number(productsRow.total_products || 0),
      lowStockCount: Number(lowStockRow.low_stock_count || 0),
    },
    recentOrders,
    revenueByDay: revenueByDay.reverse(),
    topProducts,
  });
});

export const getSalesReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const conditions = [];
  const params = [];

  if (startDate) {
    conditions.push('DATE(o.created_at) >= ?');
    params.push(startDate);
  }
  if (endDate) {
    conditions.push('DATE(o.created_at) <= ?');
    params.push(endDate);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const statusBreakdown = await query(
    `SELECT o.status, COUNT(*) AS count, COALESCE(SUM(o.total_amount), 0) AS amount
     FROM orders o
     ${where}
     GROUP BY o.status`,
    params
  );

  const orders = await query(
    `SELECT o.order_number, o.shipping_name, o.shipping_email, o.subtotal, o.shipping_fee, o.total_amount, o.status, o.payment_status, o.created_at
     FROM orders o
     ${where}
     ORDER BY o.created_at DESC
     LIMIT 200`,
    params
  );

  res.json({ success: true, statusBreakdown, orders });
});

export const listCustomers = asyncHandler(async (req, res) => {
  const customers = await query(
    `SELECT u.id, u.name, u.email, u.phone, u.is_active, u.created_at,
            COUNT(o.id) AS order_count,
            COALESCE(SUM(CASE WHEN o.payment_status = 'Paid' THEN o.total_amount ELSE 0 END), 0) AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     WHERE u.role = 'customer'
     GROUP BY u.id
     ORDER BY u.created_at DESC`
  );
  res.json({ success: true, customers });
});

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }

  await query(
    `INSERT INTO newsletter_subscribers (email, is_active)
     VALUES (?, 1)
     ON DUPLICATE KEY UPDATE is_active = 1`,
    [email.trim().toLowerCase()]
  );

  res.status(201).json({ success: true, message: 'Welcome to OliveCris. You are subscribed to our journal.' });
});
