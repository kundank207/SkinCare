import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler, slugify } from '../utils/helpers.js';

async function attachImagesToProducts(products) {
  if (!products.length) return [];
  const ids = products.map((p) => p.id);
  const placeholders = ids.map(() => '?').join(',');
  const images = await query(
    `SELECT id, product_id, image_url, alt_text, is_primary, display_order
     FROM product_images
     WHERE product_id IN (${placeholders})
     ORDER BY is_primary DESC, display_order ASC, id ASC`,
    ids
  );

  const imageMap = new Map();
  for (const img of images) {
    if (!imageMap.has(img.product_id)) imageMap.set(img.product_id, []);
    imageMap.get(img.product_id).push(img);
  }

  return products.map((p) => {
    const imgs = imageMap.get(p.id) || [];
    return {
      ...p,
      images: imgs,
      primary_image: imgs[0]?.image_url || '/images/collection-skincare.jpg',
    };
  });
}

export const listProducts = asyncHandler(async (req, res) => {
  const {
    category,
    search,
    minPrice,
    maxPrice,
    featured,
    bestSeller,
    sort = 'newest',
    page = 1,
    limit = 12,
    includeUnpublished,
  } = req.query;

  const isAdminView = includeUnpublished === 'true' && req.user?.role === 'admin';
  const conditions = [];
  const params = [];

  if (!isAdminView) {
    conditions.push('p.is_published = 1');
  }

  if (category && category !== 'all') {
    conditions.push('(c.slug = ? OR c.id = ?)');
    params.push(category, Number(category) || 0);
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(p.name LIKE ? OR p.short_description LIKE ? OR p.ingredients LIKE ? OR p.sku LIKE ?)');
    params.push(term, term, term, term);
  }

  if (minPrice !== undefined && minPrice !== '') {
    conditions.push('COALESCE(p.discount_price, p.price) >= ?');
    params.push(Number(minPrice));
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    conditions.push('COALESCE(p.discount_price, p.price) <= ?');
    params.push(Number(maxPrice));
  }

  if (featured === 'true') {
    conditions.push('p.is_featured = 1');
  }

  if (bestSeller === 'true') {
    conditions.push('p.is_best_seller = 1');
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const sortMap = {
    newest: 'p.created_at DESC',
    price_asc: 'COALESCE(p.discount_price, p.price) ASC',
    price_desc: 'COALESCE(p.discount_price, p.price) DESC',
    name_asc: 'p.name ASC',
    featured: 'p.is_featured DESC, p.is_best_seller DESC, p.created_at DESC',
  };
  const orderBy = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const offset = (pageNum - 1) * limitNum;

  const countRows = await query(
    `SELECT COUNT(*) AS total
     FROM products p
     JOIN categories c ON c.id = p.category_id
     ${whereClause}`,
    params
  );
  const total = countRows[0].total;

  const rows = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
            COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.product_id = p.id AND r.is_approved = 1), 0) AS avg_rating,
            (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id AND r.is_approved = 1) AS review_count
     FROM products p
     JOIN categories c ON c.id = p.category_id
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ${limitNum} OFFSET ${offset}`,
    params
  );

  const products = await attachImagesToProducts(rows);

  res.json({
    success: true,
    products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const isAdmin = req.user?.role === 'admin';
  const publishClause = isAdmin ? '' : 'AND p.is_published = 1';

  const rows = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
            COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.product_id = p.id AND r.is_approved = 1), 0) AS avg_rating,
            (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id AND r.is_approved = 1) AS review_count
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE (p.slug = ? OR p.id = ?) ${publishClause}
     LIMIT 1`,
    [idOrSlug, Number(idOrSlug) || 0]
  );

  if (!rows.length) {
    throw new ApiError(404, 'Product not found.');
  }

  const [product] = await attachImagesToProducts(rows);
  res.json({ success: true, product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    category_id,
    name,
    sku,
    short_description,
    description,
    ingredients,
    usage_instructions,
    size_label,
    price,
    discount_price,
    stock,
    is_featured = false,
    is_best_seller = false,
    is_published = true,
  } = req.body;

  const baseSlug = slugify(name);
  const slugCheck = await query('SELECT id FROM products WHERE slug = ? LIMIT 1', [baseSlug]);
  const slug = slugCheck.length ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const skuCheck = await query('SELECT id FROM products WHERE sku = ? LIMIT 1', [sku]);
  if (skuCheck.length) {
    throw new ApiError(409, 'A product with this SKU already exists.');
  }

  const result = await query(
    `INSERT INTO products (
      category_id, name, slug, sku, short_description, description, ingredients,
      usage_instructions, size_label, price, discount_price, stock,
      is_featured, is_best_seller, is_published
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(category_id),
      name,
      slug,
      sku,
      short_description || null,
      description,
      ingredients || null,
      usage_instructions || null,
      size_label || null,
      Number(price),
      discount_price !== undefined && discount_price !== '' && discount_price !== null ? Number(discount_price) : null,
      Number(stock),
      is_featured ? 1 : 0,
      is_best_seller ? 1 : 0,
      is_published ? 1 : 0,
    ]
  );

  const [created] = await query('SELECT * FROM products WHERE id = ?', [result.insertId]);
  const [product] = await attachImagesToProducts([created]);
  res.status(201).json({ success: true, product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT id FROM products WHERE id = ?', [id]);
  if (!existing.length) {
    throw new ApiError(404, 'Product not found.');
  }

  const {
    category_id,
    name,
    sku,
    short_description,
    description,
    ingredients,
    usage_instructions,
    size_label,
    price,
    discount_price,
    stock,
    is_featured = false,
    is_best_seller = false,
    is_published = true,
  } = req.body;

  await query(
    `UPDATE products
     SET category_id = ?, name = ?, sku = ?, short_description = ?, description = ?,
         ingredients = ?, usage_instructions = ?, size_label = ?, price = ?,
         discount_price = ?, stock = ?, is_featured = ?, is_best_seller = ?, is_published = ?
     WHERE id = ?`,
    [
      Number(category_id),
      name,
      sku,
      short_description || null,
      description,
      ingredients || null,
      usage_instructions || null,
      size_label || null,
      Number(price),
      discount_price !== undefined && discount_price !== '' && discount_price !== null ? Number(discount_price) : null,
      Number(stock),
      is_featured ? 1 : 0,
      is_best_seller ? 1 : 0,
      is_published ? 1 : 0,
      id,
    ]
  );

  const [updated] = await query('SELECT * FROM products WHERE id = ?', [id]);
  const [product] = await attachImagesToProducts([updated]);
  res.json({ success: true, product });
});

export const togglePublishProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const rows = await query('SELECT id, is_published FROM products WHERE id = ?', [id]);
  if (!rows.length) throw new ApiError(404, 'Product not found.');
  const nextState = rows[0].is_published ? 0 : 1;
  await query('UPDATE products SET is_published = ? WHERE id = ?', [nextState, id]);
  res.json({ success: true, is_published: Boolean(nextState) });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const orderUsage = await query('SELECT COUNT(*) AS cnt FROM order_items WHERE product_id = ?', [id]);
  if (orderUsage[0].cnt > 0) {
    // Preserve order history integrity: unpublish instead of hard deleting if referenced in orders
    await query('UPDATE products SET is_published = 0 WHERE id = ?', [id]);
    return res.json({
      success: true,
      message: 'Product has existing orders so it was unpublished to preserve order history.',
      softDeleted: true,
    });
  }

  const result = await query('DELETE FROM products WHERE id = ?', [id]);
  if (!result.affectedRows) throw new ApiError(404, 'Product not found.');
  res.json({ success: true, message: 'Product deleted permanently.' });
});

export const uploadProductImages = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const prod = await query('SELECT id, name FROM products WHERE id = ?', [id]);
  if (!prod.length) throw new ApiError(404, 'Product not found.');
  if (!req.files || !req.files.length) throw new ApiError(400, 'Please select at least one image.');

  const existingImages = await query('SELECT COUNT(*) AS cnt FROM product_images WHERE product_id = ?', [id]);
  const hasPrimary = existingImages[0].cnt > 0;

  const inserted = [];
  for (let i = 0; i < req.files.length; i += 1) {
    const file = req.files[i];
    const imageUrl = `${env.storage.publicApiUrl}/uploads/products/${file.filename}`;
    const isPrimary = !hasPrimary && i === 0 ? 1 : 0;
    const resImg = await query(
      'INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES (?, ?, ?, ?, ?)',
      [id, imageUrl, prod[0].name, isPrimary, existingImages[0].cnt + i]
    );
    inserted.push({ id: resImg.insertId, image_url: imageUrl, is_primary: Boolean(isPrimary) });
  }

  res.status(201).json({ success: true, images: inserted });
});

export const deleteProductImage = asyncHandler(async (req, res) => {
  const { id, imageId } = req.params;
  const result = await query('DELETE FROM product_images WHERE id = ? AND product_id = ?', [imageId, id]);
  if (!result.affectedRows) throw new ApiError(404, 'Image not found.');
  res.json({ success: true, message: 'Image removed.' });
});
