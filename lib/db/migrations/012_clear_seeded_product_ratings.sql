-- Products 1-8 were seeded with rating and review_count values that no customer
-- wrote. The owner approved clearing exactly these two columns on 2026-12-30.
-- A product with an approved review is left alone, so real ratings are safe.
--
-- Values before this change, for a manual rollback (id: rating / review_count):
--   1: 4.8/124  2: 4.6/87  3: 4.9/56  4: 4.7/34
--   5: 4.9/203  6: 4.8/89  7: 4.7/67  8: 4.5/42
UPDATE products
SET rating = 0, review_count = 0
WHERE (id, slug) IN (
    (1, 'classic-white-tee'),
    (2, 'graphic-print-tee'),
    (3, 'premium-pullover-hoodie'),
    (4, 'zip-up-hoodie'),
    (5, 'personalized-photo-mug'),
    (6, 'magic-color-changing-mug'),
    (7, 'custom-snapback-cap'),
    (8, 'classic-dad-hat')
  )
  AND NOT EXISTS (
    SELECT 1 FROM reviews
    WHERE reviews.product_id = products.id AND reviews.approved = TRUE
  );
