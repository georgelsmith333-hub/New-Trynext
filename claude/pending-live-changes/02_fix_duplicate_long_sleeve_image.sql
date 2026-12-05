-- PROPOSED, NOT APPLIED. Review first. Take a Neon branch/backup first.
-- Gives "Modern Geometric Long Sleeve" its own picture. It currently shares
-- /assets/products/longsleeve_artistic.png with "Artistic Brush Stroke Long Sleeve".
-- longsleeve_abstract.png already exists in the storefront (public/assets/products)
-- and is not used by any product.
--
-- Step A (dry run): this must return exactly 1 row.
--   SELECT id, name, image_url FROM products
--   WHERE slug = 'modern-geometric-long-sleeve'
--     AND image_url = '/assets/products/longsleeve_artistic.png';
--
-- Step B (change): aborts unless exactly 1 row is updated.
DO $$
DECLARE updated_count INTEGER;
BEGIN
  UPDATE products
  SET image_url = '/assets/products/longsleeve_abstract.png',
      images    = jsonb_build_array('/assets/products/longsleeve_abstract.png'),
      updated_at = NOW()
  WHERE slug = 'modern-geometric-long-sleeve'
    AND image_url = '/assets/products/longsleeve_artistic.png';
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  IF updated_count <> 1 THEN
    RAISE EXCEPTION 'expected to update exactly 1 product, updated %', updated_count;
  END IF;
END $$;
