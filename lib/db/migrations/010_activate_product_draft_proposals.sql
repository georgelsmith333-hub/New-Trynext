ALTER TABLE product_draft_proposals
  ADD COLUMN IF NOT EXISTS activated_product_id INTEGER,
  ADD COLUMN IF NOT EXISTS activated_at TIMESTAMP;

INSERT INTO categories (name, slug, description, image_url, product_count)
VALUES
  ('Long-Sleeve Shirts', 'long-sleeve-shirts', 'Custom long-sleeve shirts with Trynext designs', '/images/cat-tshirt.png', 0),
  ('Water Bottles', 'water-bottles', 'Custom white sublimation water bottles', NULL, 0)
ON CONFLICT (slug) DO NOTHING;

WITH product_defaults AS (
  SELECT
    d.*,
    c.id AS category_id,
    CASE d.family
      WHEN 'short-sleeve-t-shirt' THEN 550::numeric
      WHEN 'long-sleeve-shirt' THEN 825::numeric
      WHEN 'hoodie' THEN 1299::numeric
      WHEN 'cap' THEN 499::numeric
      WHEN 'mug' THEN 625::numeric
      WHEN 'white-sublimation-water-bottle' THEN 725::numeric
    END AS launch_price,
    CASE d.family
      WHEN 'short-sleeve-t-shirt' THEN 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700&q=85'
      WHEN 'long-sleeve-shirt' THEN 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700&q=85'
      WHEN 'hoodie' THEN 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=700&q=85'
      WHEN 'cap' THEN 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=700&q=85'
      WHEN 'mug' THEN 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=700&q=85'
      WHEN 'white-sublimation-water-bottle' THEN 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700&q=85'
    END AS launch_image,
    CASE d.family
      WHEN 'short-sleeve-t-shirt' THEN ARRAY['S','M','L','XL','XXL']::text[]
      WHEN 'long-sleeve-shirt' THEN ARRAY['S','M','L','XL','XXL']::text[]
      WHEN 'hoodie' THEN ARRAY['S','M','L','XL','XXL']::text[]
      ELSE ARRAY[]::text[]
    END AS launch_sizes,
    CASE d.family
      WHEN 'short-sleeve-t-shirt' THEN ARRAY['Black','White','Navy','Grey']::text[]
      WHEN 'long-sleeve-shirt' THEN ARRAY['Black','White','Navy','Grey']::text[]
      WHEN 'hoodie' THEN ARRAY['Black','Grey','Navy','Maroon']::text[]
      WHEN 'cap' THEN ARRAY['Black','Navy','White']::text[]
      WHEN 'mug' THEN ARRAY['White']::text[]
      WHEN 'white-sublimation-water-bottle' THEN ARRAY['White']::text[]
    END AS launch_colors,
    CASE d.family
      WHEN 'short-sleeve-t-shirt' THEN 't-shirts'
      WHEN 'long-sleeve-shirt' THEN 'long-sleeve-shirts'
      WHEN 'hoodie' THEN 'hoodies'
      WHEN 'cap' THEN 'caps'
      WHEN 'mug' THEN 'mugs'
      WHEN 'white-sublimation-water-bottle' THEN 'water-bottles'
    END AS target_category_slug
  FROM product_draft_proposals d
  JOIN categories c ON c.slug = CASE d.family
    WHEN 'short-sleeve-t-shirt' THEN 't-shirts'
    WHEN 'long-sleeve-shirt' THEN 'long-sleeve-shirts'
    WHEN 'hoodie' THEN 'hoodies'
    WHEN 'cap' THEN 'caps'
    WHEN 'mug' THEN 'mugs'
    WHEN 'white-sublimation-water-bottle' THEN 'water-bottles'
  END
  WHERE d.draft_id BETWEEN 'TN-DRAFT-001' AND 'TN-DRAFT-060'
), prepared AS (
  SELECT
    p.*,
    CASE
      WHEN p.family IN ('short-sleeve-t-shirt','long-sleeve-shirt','hoodie') THEN
        jsonb_build_array(jsonb_build_object(
          'id', 'regular', 'name', 'Regular Fit', 'price', p.launch_price,
          'stock', 25, 'active', true, 'sizes', to_jsonb(p.launch_sizes),
          'colors', to_jsonb(p.launch_colors), 'customizationFee', 99
        ))
      ELSE
        jsonb_build_array(jsonb_build_object(
          'id', 'standard', 'name', 'Standard', 'price', p.launch_price,
          'stock', 25, 'active', true, 'oneSize', true,
          'colors', to_jsonb(p.launch_colors), 'customizationFee', 99
        ))
    END AS launch_variants
  FROM product_defaults p
), upserted AS (
  INSERT INTO products (
    name, slug, description, price, discount_price, category_id, image_url,
    images, sizes, colors, stock, featured, rating, review_count,
    customizable, tags, color_variants, variants
  )
  SELECT
    p.name,
    p.slug,
    'Custom ' || p.category_name || ' featuring the ' || p.design_concept || ' design concept. Personalize your order with Trynext Design Studio.',
    p.launch_price,
    NULL,
    p.category_id,
    p.launch_image,
    jsonb_build_array(p.launch_image),
    to_jsonb(p.launch_sizes),
    to_jsonb(p.launch_colors),
    25,
    false,
    0,
    0,
    true,
    jsonb_build_array('custom', 'new', p.family),
    '[]'::jsonb,
    p.launch_variants
  FROM prepared p
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    discount_price = EXCLUDED.discount_price,
    category_id = EXCLUDED.category_id,
    image_url = EXCLUDED.image_url,
    images = EXCLUDED.images,
    sizes = EXCLUDED.sizes,
    colors = EXCLUDED.colors,
    stock = EXCLUDED.stock,
    featured = EXCLUDED.featured,
    customizable = EXCLUDED.customizable,
    tags = EXCLUDED.tags,
    color_variants = EXCLUDED.color_variants,
    variants = EXCLUDED.variants,
    updated_at = NOW()
  RETURNING id, slug
)
UPDATE product_draft_proposals d
SET review_status = 'activated',
    activated_product_id = u.id,
    activated_at = COALESCE(d.activated_at, NOW()),
    updated_at = NOW()
FROM upserted u
WHERE d.slug = u.slug;

UPDATE categories c
SET product_count = (
  SELECT count(*)::integer FROM products p WHERE p.category_id = c.id
)
WHERE c.slug IN ('t-shirts', 'hoodies', 'mugs', 'caps', 'custom-orders', 'long-sleeve-shirts', 'water-bottles');
