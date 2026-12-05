-- READ-ONLY. Safe to run any time. Changes nothing.
-- 1) Overall counts
SELECT
  count(*)                                                        AS products,
  count(*) FILTER (WHERE coalesce(image_url, '') = '')            AS no_image,
  count(*) FILTER (WHERE jsonb_array_length(coalesce(images, '[]'::jsonb)) <= 1) AS one_or_zero_gallery_images,
  count(*) FILTER (WHERE image_url ILIKE '%unsplash.com%')        AS stock_photo,
  count(*) FILTER (WHERE image_url ILIKE 'http%' AND image_url NOT ILIKE '%trynext.shop%' AND image_url NOT ILIKE '%unsplash.com%') AS other_external_host,
  count(*) FILTER (WHERE image_url ILIKE '%manuscdn.com%')        AS on_manus_cdn,
  count(*) FILTER (WHERE image_url ILIKE '%placeholder%')         AS placeholder
FROM products;

-- 2) Products that share the same primary picture
SELECT image_url, count(*) AS products, string_agg(name, ' | ' ORDER BY name) AS names
FROM products
WHERE coalesce(image_url, '') <> ''
GROUP BY image_url
HAVING count(*) > 1
ORDER BY products DESC;

-- 3) Per product detail for anything that needs attention
SELECT id, name, slug, image_url,
       jsonb_array_length(coalesce(images, '[]'::jsonb)) AS gallery_images,
       CASE
         WHEN coalesce(image_url, '') = ''              THEN 'no image'
         WHEN image_url ILIKE '%unsplash.com%'          THEN 'stock photo'
         WHEN image_url ILIKE '%manuscdn.com%'          THEN 'on Manus CDN'
         WHEN image_url ILIKE 'http%' AND image_url NOT ILIKE '%trynext.shop%' THEN 'external host'
         WHEN image_url ILIKE '%placeholder%'           THEN 'placeholder'
         ELSE 'one image only'
       END AS main_issue
FROM products
WHERE coalesce(image_url, '') = ''
   OR image_url ILIKE '%unsplash.com%'
   OR image_url ILIKE '%manuscdn.com%'
   OR (image_url ILIKE 'http%' AND image_url NOT ILIKE '%trynext.shop%')
   OR image_url ILIKE '%placeholder%'
   OR jsonb_array_length(coalesce(images, '[]'::jsonb)) <= 1
ORDER BY main_issue, name;

-- 4) Products showing the artwork that reads "Birthaay" (needs regenerated art)
SELECT id, name, slug, image_url
FROM products
WHERE image_url ILIKE '%tshirt_birthday%' OR image_url ILIKE '%tshirt_panda%';
