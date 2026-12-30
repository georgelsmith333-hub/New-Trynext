-- Corrects statements in older blog posts that the business does not support
-- (print methods, minimum order, discounts, delivery promises) and removes the
-- public test post. The owner approved both on 2026-12-30. Each change replaces an
-- exact sentence, so a post edited in Admin since then is left as it is. Titles,
-- addresses and all other text stay the same to protect existing search traffic.

UPDATE blog_posts SET content = replace(content, 'Standard orders are printed within 2–3 business days. Rush orders within Dhaka can be completed in 24 hours.', 'Standard delivery takes 3–5 days. In special cases we can finish faster, so message us on WhatsApp before you order.'), updated_at = NOW()
WHERE slug = 'birthday-gift-ideas-custom-mugs' AND position('Standard orders are printed within 2–3 business days. Rush orders within Dhaka can be completed in 24 hours.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'Same-week delivery available in Dhaka.', 'Standard delivery takes 3–5 days.'), updated_at = NOW()
WHERE slug = 'birthday-gift-ideas-custom-mugs' AND position('Same-week delivery available in Dhaka.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'in embroidered-style printing', 'printed on the front'), updated_at = NOW()
WHERE slug = 'eid-gift-ideas-personalised-apparel' AND position('in embroidered-style printing' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'Dhaka rush orders can be accommodated within 48 hours.', 'For a faster order, ask us on WhatsApp first.'), updated_at = NOW()
WHERE slug = 'eid-gift-ideas-personalised-apparel' AND position('Dhaka rush orders can be accommodated within 48 hours.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'Minimum order: 10 pieces.', 'There is no minimum order.'), updated_at = NOW()
WHERE slug = 'custom-tshirts-wedding-favours-bangladesh' AND position('Minimum order: 10 pieces.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'the per-unit cost can drop to ৳350–৳450 — less than most sweet boxes or traditional favours.', 'up to 25% off can be agreed, so ask us for your exact price.'), updated_at = NOW()
WHERE slug = 'custom-tshirts-wedding-favours-bangladesh' AND position('the per-unit cost can drop to ৳350–৳450 — less than most sweet boxes or traditional favours.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'receive per-unit discounts starting at 15%', 'receive 15% off'), updated_at = NOW()
WHERE slug = 'custom-tshirts-wedding-favours-bangladesh' AND position('receive per-unit discounts starting at 15%' IN content) > 0;

UPDATE blog_posts SET content = replace(content, '<h3>Screen Printing</h3>
<p>Best for: Large orders (20+ pieces) with 1–4 solid colours. Extremely durable — prints last the life of the garment with proper care. Most cost-effective for bulk orders.</p>
<h3>Direct-to-Garment (DTG)</h3>
<p>Best for: Full-colour photo prints, complex gradients, or small-batch orders. Prints look and feel like the fabric itself. Slight texture is normal.</p>
<h3>Sublimation</h3>
<p>Best for: Polyester or polyester-blend fabrics. Produces photographic-quality all-over prints. Not suitable for 100% cotton.</p>', '<h3>DTF (Direct to Film)</h3>
<p>This is the method Trynext uses for clothing. Your design is printed on film in full colour and heat-pressed onto the fabric. It works for one piece or hundreds, on cotton and cotton-polyester, and on light and dark colours.</p>'), updated_at = NOW()
WHERE slug = 'choose-right-custom-tshirt-for-brand' AND position('<h3>Screen Printing</h3>
<p>Best for: Large orders (20+ pieces) with 1–4 solid colours. Extremely durable — prints last the life of the garment with proper care. Most cost-effective for bulk orders.</p>
<h3>Direct-to-Garment (DTG)</h3>
<p>Best for: Full-colour photo prints, complex gradients, or small-batch orders. Prints look and feel like the fabric itself. Slight texture is normal.</p>
<h3>Sublimation</h3>
<p>Best for: Polyester or polyester-blend fabrics. Produces photographic-quality all-over prints. Not suitable for 100% cotton.</p>' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'TryNex''s standard tees fall in this range.', 'This range suits most everyday T-shirts.'), updated_at = NOW()
WHERE slug = 'choose-right-custom-tshirt-for-brand' AND position('TryNex''s standard tees fall in this range.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'We pre-wash all tees before printing to prevent post-print shrinkage.', 'Wash cotton in cold water to keep shrinkage small.'), updated_at = NOW()
WHERE slug = 'choose-right-custom-tshirt-for-brand' AND position('We pre-wash all tees before printing to prevent post-print shrinkage.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'For polo shirts, an embroidered logo on the chest gives a premium feel.', 'For polo shirts, a small, clean chest print looks professional.'), updated_at = NOW()
WHERE slug = 'brand-identity-custom-corporate-uniforms' AND position('For polo shirts, an embroidered logo on the chest gives a premium feel.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'At TryNex, we match your colours within a ±2% Delta E tolerance.', 'Send us your colour codes, so we can print as close to them as possible.'), updated_at = NOW()
WHERE slug = 'brand-identity-custom-corporate-uniforms' AND position('At TryNex, we match your colours within a ±2% Delta E tolerance.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'At 20+ pieces, per-unit costs drop 10–15%.', 'You get 15% off from 20 pieces, and up to 25% can be agreed from 100.'), updated_at = NOW()
WHERE slug = 'custom-logo-printing-small-businesses-dhaka' AND position('At 20+ pieces, per-unit costs drop 10–15%.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'For logo-printed items, however, we recommend a minimum batch of 10 pieces to benefit from our standard per-unit pricing.', 'One piece also works well as a sample.'), updated_at = NOW()
WHERE slug = 'custom-logo-printing-small-businesses-dhaka' AND position('For logo-printed items, however, we recommend a minimum batch of 10 pieces to benefit from our standard per-unit pricing.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'Same-day processing in Dhaka available for orders placed before 10 AM.', 'Standard delivery takes 3–5 days.'), updated_at = NOW()
WHERE slug = 'custom-logo-printing-small-businesses-dhaka' AND position('Same-day processing in Dhaka available for orders placed before 10 AM.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'We also offer a startup discount of 10% on first orders — WhatsApp 01903426915 to claim it.', 'You get 15% off from 20 pieces, and up to 25% can be agreed from 100.'), updated_at = NOW()
WHERE slug = 'startup-branded-merchandise-from-day-one' AND position('We also offer a startup discount of 10% on first orders — WhatsApp 01903426915 to claim it.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'We will create three design concepts within 48 hours for you to approve.', 'We help you prepare the artwork, and you approve it before we print.'), updated_at = NOW()
WHERE slug = 'startup-branded-merchandise-from-day-one' AND position('We will create three design concepts within 48 hours for you to approve.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'with the employee''s name embroidered and', 'with the employee''s name printed on it and'), updated_at = NOW()
WHERE slug = 'employee-appreciation-gifts-custom-apparel' AND position('with the employee''s name embroidered and' IN content) > 0;

UPDATE blog_posts SET content = replace(content, '<p>Plastisol ink (the standard for screen printing) is opaque — it sits on top of the fabric like a layer of paint. This means colour accuracy is high on light and dark fabrics alike. DTG ink is semi-transparent and is absorbed into the fabric — colours appear slightly different depending on the fabric colour underneath. When in doubt, order a colour proof.</p>', '<p>We print clothing with DTF (Direct to Film). A white layer sits under the colours, so designs stay bright on light and dark fabric. Colours can still look slightly different from your screen. When in doubt, order one piece first.</p>'), updated_at = NOW()
WHERE slug = 'colour-theory-custom-apparel-design' AND position('<p>Plastisol ink (the standard for screen printing) is opaque — it sits on top of the fabric like a layer of paint. This means colour accuracy is high on light and dark fabrics alike. DTG ink is semi-transparent and is absorbed into the fabric — colours appear slightly different depending on the fabric colour underneath. When in doubt, order a colour proof.</p>' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'Limit your design to three colours maximum for screen printing.', 'DTF can print many colours, but three main colours are usually enough.'), updated_at = NOW()
WHERE slug = 'colour-theory-custom-apparel-design' AND position('Limit your design to three colours maximum for screen printing.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, 'For DTG printing, we use water-based inks with no heavy metals or phthalates.', 'We print clothing with DTF, only after you order, so we do not print stock that nobody wants.'), updated_at = NOW()
WHERE slug = 'sustainable-fashion-custom-apparel-bangladesh' AND position('For DTG printing, we use water-based inks with no heavy metals or phthalates.' IN content) > 0;

UPDATE blog_posts SET content = replace(content, '<strong>Water-based inks:</strong>', '<strong>Printed to order:</strong>'), updated_at = NOW()
WHERE slug = 'sustainable-fashion-custom-apparel-bangladesh' AND position('<strong>Water-based inks:</strong>' IN content) > 0;

-- The brand is spelled Trynext. Lower-case account names and email addresses are not changed.
UPDATE blog_posts
SET title = replace(title, 'TryNex ', 'Trynext '),
    excerpt = replace(excerpt, 'TryNex ', 'Trynext '),
    content = regexp_replace(content, 'TryNex\M', 'Trynext', 'g'),
    author = replace(author, 'TryNex ', 'Trynext '),
    author_bio = replace(author_bio, 'TryNex ', 'Trynext ')
WHERE slug NOT IN ('behind-the-scenes-trynex-lifestyle', 'title-started-1st-blog')
  AND (title LIKE '%TryNex%' OR excerpt LIKE '%TryNex%' OR content LIKE '%TryNex%' OR author LIKE '%TryNex%' OR author_bio LIKE '%TryNex%');

-- Test post with no content: title "Title started 1st blog", excerpt "Brief Summary",
-- content "Context", author "TryNex Team", category "General".
DELETE FROM blog_posts WHERE slug = 'title-started-1st-blog' AND length(content) < 40;
