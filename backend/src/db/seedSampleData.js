import dotenv from 'dotenv';
import { pool, query } from '../config/db.js';

dotenv.config();

const CATEGORIES = [
  { name: 'Face Wash', slug: 'face-wash', description: 'Gentle botanical cleansers that purify without stripping natural moisture.', display_order: 1 },
  { name: 'Face Serum', slug: 'face-serum', description: 'Concentrated cold-pressed olive squalane and active botanical elixirs.', display_order: 2 },
  { name: 'Toner', slug: 'toner', description: 'Alcohol-free floral & olive leaf hydrosols to balance and refine pores.', display_order: 3 },
  { name: 'Moisturizer', slug: 'moisturizer', description: 'Velvety barrier-repair creams enriched with Mediterranean olive ceramides.', display_order: 4 },
  { name: 'Night Cream', slug: 'night-cream', description: 'Restorative overnight treatments for cellular renewal and luminous skin.', display_order: 5 },
  { name: 'Sunscreen', slug: 'sunscreen', description: 'Weightless broad-spectrum SPF 50+ protection with zero white cast.', display_order: 6 },
  { name: 'Shampoo', slug: 'shampoo', description: 'Sulfate-free olive & rosemary cleansing rituals for scalp vitality.', display_order: 7 },
  { name: 'Conditioner', slug: 'conditioner', description: 'Silky botanical detanglers that seal cuticles with weightless shine.', display_order: 8 },
  { name: 'Hair Serum', slug: 'hair-serum', description: 'Cold-pressed olive & argan finishing drops for frizz-free radiance.', display_order: 9 },
];

const SAMPLE_PRODUCTS = [
  {
    categorySlug: 'face-wash',
    name: 'Olive & White Tea Velvet Cleanser',
    slug: 'olive-white-tea-velvet-cleanser',
    sku: 'OLV-FW-001',
    short_description: 'pH-balanced creamy botanical gel cleanser with cold-pressed olive leaf extract.',
    description: 'A cushiony, non-stripping facial cleanser formulated with extra-virgin olive leaf hydrosol, white tea polyphenols, and amino acid surfactants. Melts away impurities and daily SPF while leaving the skin barrier supple and calm.',
    ingredients: 'Aqua, Olea Europaea (Olive) Leaf Extract, Camellia Sinensis (White Tea) Extract, Sodium Cocoyl Glutamate, Glycerin, Panthenol, Chamomilla Recutita Flower Extract, Tocopherol.',
    usage_instructions: 'Massage 1-2 pumps onto damp skin in gentle circular motions for 45 seconds. Rinse with lukewarm water morning and evening.',
    size_label: '150 ml',
    price: 1250,
    discount_price: 990,
    stock: 48,
    is_featured: 1,
    is_best_seller: 1,
    image_url: '/images/collection-skincare.jpg',
  },
  {
    categorySlug: 'face-serum',
    name: 'Liquid Gold Olive Squalane & Vitamin C Elixir',
    slug: 'liquid-gold-olive-squalane-vitamin-c-elixir',
    sku: 'OLV-FS-002',
    short_description: '15% stabilized Vitamin C suspended in bio-fermented olive squalane for glass-skin radiance.',
    description: 'Our signature illuminating serum pairs 100% plant-derived olive squalane with ethyl ascorbic acid and niacinamide to visibly brighten dark spots, firm fine lines, and impart an unmistakable champagne glow.',
    ingredients: 'Olive Squalane, 3-O-Ethyl Ascorbic Acid (15%), Niacinamide, Olea Europaea Fruit Oil, Ferulic Acid, Rosa Canina Seed Oil, Sodium Hyaluronate.',
    usage_instructions: 'Apply 3-4 drops to cleansed, toned skin every morning before moisturizer and sunscreen.',
    size_label: '30 ml',
    price: 2450,
    discount_price: 2150,
    stock: 36,
    is_featured: 1,
    is_best_seller: 1,
    image_url: '/images/hero-banner.jpg',
  },
  {
    categorySlug: 'toner',
    name: 'Neroli & Olive Leaf Balancing Mist Toner',
    slug: 'neroli-olive-leaf-balancing-mist-toner',
    sku: 'OLV-TN-003',
    short_description: 'Alcohol-free botanical essence that hydrates, refines pores, and preps skin.',
    description: 'Steam-distilled Mediterranean neroli blossom water blended with polyphenol-rich olive leaf extract and PHA to gently refine texture and flood dehydrated skin with weightless moisture.',
    ingredients: 'Citrus Aurantium Amara (Neroli) Flower Water, Olea Europaea Leaf Extract, Gluconolactone (PHA), Betaine, Allantoin, Centella Asiatica Extract.',
    usage_instructions: 'Mist generously onto cleansed face or press into skin with palms morning and night.',
    size_label: '120 ml',
    price: 1350,
    discount_price: null,
    stock: 42,
    is_featured: 0,
    is_best_seller: 1,
    image_url: '/images/about-story.jpg',
  },
  {
    categorySlug: 'moisturizer',
    name: 'Ceramide & Olive Butter Barrier Cream',
    slug: 'ceramide-olive-butter-barrier-cream',
    sku: 'OLV-MZ-004',
    short_description: '72-hour cashmere hydration with bio-identical ceramides and whipped olive butter.',
    description: 'A decadent yet breathable daily moisturizer engineered with a 3:1:1 ceramide complex, Mediterranean olive unsaponifiables, and multi-molecular hyaluronic acid to deeply restore compromised moisture barriers.',
    ingredients: 'Aqua, Olea Europaea Fruit Butter, Squalane, Ceramide NP, Ceramide AP, Ceramide EOP, Sodium Hyaluronate, Shea Butter Ethyl Esters, Bisabolol.',
    usage_instructions: 'Warm a pearl-sized amount between fingertips and press gently onto face and neck after serum.',
    size_label: '50 ml',
    price: 1950,
    discount_price: 1690,
    stock: 30,
    is_featured: 1,
    is_best_seller: 1,
    image_url: '/images/collection-skincare.jpg',
  },
  {
    categorySlug: 'night-cream',
    name: 'Bakuchiol & Olive Peptide Overnight Souffle',
    slug: 'bakuchiol-olive-peptide-overnight-souffle',
    sku: 'OLV-NC-005',
    short_description: 'Gentle plant-retinol alternative & copper peptide cream for overnight renewal.',
    description: 'Wake up to visibly plumper, smoother skin. Powered by 1% pure Bakuchiol, olive-derived peptides, and evening primrose oil to accelerate nighttime cellular turnover without irritation.',
    ingredients: 'Aqua, Olea Europaea Oil, Bakuchiol (1%), Palmitoyl Tripeptide-1, Oenothera Biennis Oil, Squalane, Madecassoside, Tocopheryl Acetate.',
    usage_instructions: 'Apply as the final step of your evening ritual onto clean skin.',
    size_label: '50 ml',
    price: 2650,
    discount_price: 2290,
    stock: 24,
    is_featured: 1,
    is_best_seller: 0,
    image_url: '/images/hero-banner.jpg',
  },
  {
    categorySlug: 'sunscreen',
    name: 'Silk Veil Invisible Mineral SPF 50+ PA++++',
    slug: 'silk-veil-invisible-mineral-spf-50',
    sku: 'OLV-SS-006',
    short_description: 'Zero-white-cast satin-finish broad-spectrum sunscreen infused with olive antioxidants.',
    description: 'A weightless, breathable sunscreen that glides on like a luxury serum. Shields against UVA/UVB and blue light while olive polyphenols neutralize free radicals.',
    ingredients: 'Zinc Oxide (Non-Nano), Olive Squalane, Ectoin, Olea Europaea Leaf Extract, Niacinamide, Bisabolol, Vitamin E.',
    usage_instructions: 'Apply two finger-lengths evenly over face and neck 15 minutes before sun exposure. Reapply every 3 hours.',
    size_label: '50 ml',
    price: 1550,
    discount_price: 1390,
    stock: 55,
    is_featured: 0,
    is_best_seller: 1,
    image_url: '/images/collection-skincare.jpg',
  },
  {
    categorySlug: 'shampoo',
    name: 'Rosemary & Cold-Pressed Olive Clarifying Shampoo',
    slug: 'rosemary-olive-clarifying-shampoo',
    sku: 'OLV-SH-007',
    short_description: 'Sulfate-free botanical scalp cleanser that boosts fullness and hair vitality.',
    description: 'Gently lifts buildup while nourishing follicles with organic rosemary oil, cold-pressed olive lipids, and rice protein for bouncy, luminous strands.',
    ingredients: 'Aqua, Sodium Lauroyl Methyl Isethionate, Rosmarinus Officinalis Leaf Oil, Olea Europaea Fruit Oil, Hydrolyzed Rice Protein, Biotin, Panthenol.',
    usage_instructions: 'Lather into wet scalp, massage for 2 minutes to stimulate circulation, and rinse thoroughly.',
    size_label: '250 ml',
    price: 1450,
    discount_price: 1250,
    stock: 40,
    is_featured: 1,
    is_best_seller: 0,
    image_url: '/images/collection-haircare.jpg',
  },
  {
    categorySlug: 'conditioner',
    name: 'Silk Olive & Keratin Restorative Conditioner',
    slug: 'silk-olive-keratin-restorative-conditioner',
    sku: 'OLV-CD-008',
    short_description: 'Silicone-free rich botanical conditioner for mirror-like softness and slip.',
    description: 'Seals split ends and restores elasticity using plant-derived keratin peptides, olive squalane, and chamomile butter without weighing fine hair down.',
    ingredients: 'Aqua, Cetearyl Alcohol, Olea Europaea Fruit Oil, Hydrolyzed Wheat Protein, Squalane, Argania Spinosa Kernel Oil, Guar Hydroxypropyltrimonium Chloride.',
    usage_instructions: 'Apply from mid-lengths to ends after shampooing. Leave for 3 minutes and rinse with cool water.',
    size_label: '250 ml',
    price: 1550,
    discount_price: null,
    stock: 35,
    is_featured: 0,
    is_best_seller: 0,
    image_url: '/images/collection-haircare.jpg',
  },
  {
    categorySlug: 'hair-serum',
    name: 'Golden Olive & Argan Gloss Hair Elixir',
    slug: 'golden-olive-argan-gloss-hair-elixir',
    sku: 'OLV-HS-009',
    short_description: 'Featherlight heat-protectant finishing oil for frizz control and glass-hair shine.',
    description: 'A dry-touch botanical oil serum combining cold-pressed Tuscan olive oil, Moroccan argan, and abyssinian seed oil to tame flyaways and protect up to 230°C.',
    ingredients: 'Crambe Abyssinica Seed Oil, Olea Europaea Fruit Oil, Argania Spinosa Kernel Oil, Hemisqualane, Tocopherol, Jasminum Officinale Oil.',
    usage_instructions: 'Warm 1-2 drops between palms and smooth through damp or dry lengths and ends.',
    size_label: '50 ml',
    price: 1750,
    discount_price: 1490,
    stock: 44,
    is_featured: 1,
    is_best_seller: 1,
    image_url: '/images/collection-haircare.jpg',
  },
];

async function seedSampleData() {
  for (const cat of CATEGORIES) {
    await query(
      `INSERT INTO categories (name, slug, description, display_order, is_active)
       VALUES (?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE description = VALUES(description), display_order = VALUES(display_order)`,
      [cat.name, cat.slug, cat.description, cat.display_order]
    );
  }

  const catRows = await query('SELECT id, slug FROM categories');
  const catMap = new Map(catRows.map((c) => [c.slug, c.id]));

  for (const p of SAMPLE_PRODUCTS) {
    const categoryId = catMap.get(p.categorySlug);
    if (!categoryId) continue;

    const existing = await query('SELECT id FROM products WHERE sku = ? LIMIT 1', [p.sku]);
    let productId;

    if (existing.length) {
      productId = existing[0].id;
    } else {
      const res = await query(
        `INSERT INTO products (
          category_id, name, slug, sku, short_description, description, ingredients,
          usage_instructions, size_label, price, discount_price, stock,
          is_featured, is_best_seller, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          categoryId, p.name, p.slug, p.sku, p.short_description, p.description,
          p.ingredients, p.usage_instructions, p.size_label, p.price, p.discount_price,
          p.stock, p.is_featured, p.is_best_seller,
        ]
      );
      productId = res.insertId;
    }

    const existingImgs = await query('SELECT image_url FROM product_images WHERE product_id = ?', [productId]);
    const existingSet = new Set(existingImgs.map((img) => img.image_url));
    const isHair = ['shampoo', 'conditioner', 'hair-serum'].includes(p.categorySlug);
    const galleryUrls = isHair
      ? [
          p.image_url,
          '/images/olivecris-collection-banner.jpg',
          '/images/about-story.jpg',
          '/images/hero-banner.jpg',
        ]
      : [
          p.image_url,
          '/images/olivecris-collection-banner.jpg',
          '/images/hero-banner.jpg',
          '/images/about-story.jpg',
        ];

    const uniqueGallery = [...new Set(galleryUrls)];
    for (let i = 0; i < uniqueGallery.length; i += 1) {
      const url = uniqueGallery[i];
      if (!existingSet.has(url)) {
        await query(
          `INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
           VALUES (?, ?, ?, ?, ?)`,
          [productId, url, `${p.name} - View ${i + 1}`, existingImgs.length === 0 && i === 0 ? 1 : 0, i]
        );
      }
    }
  }

  const allProducts = await query(
    `SELECT p.id, p.name, c.slug AS category_slug
     FROM products p
     JOIN categories c ON c.id = p.category_id`
  );
  const hairCategories = new Set(['shampoo', 'conditioner', 'hair-serum']);

  for (const product of allProducts) {
    const existingImgs = await query(
      'SELECT image_url, is_primary, display_order FROM product_images WHERE product_id = ?',
      [product.id]
    );
    const existingUrls = new Set(existingImgs.map((img) => img.image_url));
    const sharedGallery = hairCategories.has(product.category_slug)
      ? [
          '/images/collection-haircare.jpg',
          '/images/olivecris-collection-banner.jpg',
          '/images/about-story.jpg',
          '/images/hero-banner.jpg',
        ]
      : [
          '/images/collection-skincare.jpg',
          '/images/olivecris-collection-banner.jpg',
          '/images/hero-banner.jpg',
          '/images/about-story.jpg',
        ];
    const nextOrder = existingImgs.reduce(
      (maxOrder, img) => Math.max(maxOrder, Number(img.display_order) || 0),
      -1
    ) + 1;
    let hasPrimary = existingImgs.some((img) => Number(img.is_primary) === 1);
    let addedCount = 0;

    for (const url of sharedGallery) {
      if (existingUrls.has(url)) continue;

      await query(
        `INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
         VALUES (?, ?, ?, ?, ?)`,
        [
          product.id,
          url,
          `${product.name} - Gallery view`,
          hasPrimary ? 0 : 1,
          nextOrder + addedCount,
        ]
      );
      hasPrimary = true;
      addedCount += 1;
    }
  }

  const bannerCount = await query('SELECT COUNT(*) AS cnt FROM banners');
  if (bannerCount[0].cnt === 0) {
    await query(
      `INSERT INTO banners (title, subtitle, cta_text, cta_link, image_url, placement, display_order, is_active)
       VALUES
       ('Nature Meets Luxury', 'Cold-pressed Mediterranean olive actives crafted into clinical-grade skincare & haircare rituals.', 'Explore Collection', '/shop', '/images/olivecris-collection-banner.jpg', 'hero', 1, 1),
       ('The Luminous Skincare Ritual', 'Barrier-first formulations powered by bio-fermented olive squalane & botanical peptides.', 'Shop Skincare', '/shop?category=face-serum', '/images/collection-skincare.jpg', 'collection', 1, 1),
       ('Botanical Hair Alchemy', 'Sulfate-free scalp nourishment and weightless gloss elixirs for silken strands.', 'Shop Hair Care', '/shop?category=hair-serum', '/images/collection-haircare.jpg', 'collection', 2, 1)`
    );
  }

  console.log('Sample data and shared product galleries seeded successfully.');
}

seedSampleData()
  .catch((err) => {
    console.error('Sample data seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
