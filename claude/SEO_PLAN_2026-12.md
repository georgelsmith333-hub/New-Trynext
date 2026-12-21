# Trynext SEO plan — 2026-12-21

What already exists (source-wired, checked in code): page titles and descriptions per page, canonical links, Open Graph and Twitter tags, JSON-LD (Organization, Product with offers and ratings, breadcrumbs, FAQ, article), a dynamic sitemap with product images, `robots.txt` that blocks admin, cart, checkout and account, `llms.txt`, bot-only server-rendered meta for product, blog and landing pages (`functions/_middleware.ts`), keyword landing pages for Bangladesh search terms.

## Done in this pass
1. Two new landing pages for product lines that had none: `/custom-cap-bangladesh` and `/custom-long-sleeve-bangladesh` (content, route, sitemap, bot meta, footer link, route list). Claims reuse what existing pages already say (delivery, payments, no minimum).
2. Not added on purpose: a water-bottle page, because of the water-bottle customer hold.

## Next (source work Claude can do, in this order)
1. Product page structured data check: confirm price, availability and image fields come from live product data, and add `brand`, `sku`, `shippingDetails` and `hasMerchantReturnPolicy` for Google rich results.
2. Category pages: unique intro text and FAQ per category (T-shirts, hoodies, caps, mugs), with `ItemList` structured data.
3. Bengali titles and descriptions on the main landing pages (many local searches are in Bengali).
4. Image SEO: descriptive file names and alt text on product images; width and height set everywhere to protect Core Web Vitals.
5. Core Web Vitals: reduce the 566 KB entry script (split rarely used admin and studio code), preload the hero image.
6. Internal linking: related products and "popular searches" blocks on product and blog pages.
7. More blog guides on high-intent searches (gift ideas, size guide, how to design a tee), each with FAQ markup.

## Needs the owner or Manus (no secrets)
1. Google Search Console and Bing Webmaster: confirm the site is verified, the sitemap `https://trynext.shop/sitemap.xml` is submitted, and send a sanitized export of: pages indexed, pages excluded and why, top queries (last 3 months).
2. Google Business Profile for the business, if a public address or phone exists. Contact details must come from Site Settings, not from files.
3. A real product-photo set and customer reviews to publish. Ratings markup must only use real reviews.
4. Confirm the real Core Web Vitals report from Search Console (field data); the sandbox can't reach the live site.

## Rules
No fake reviews or ratings, no hidden text, no keyword stuffing, no claims about delivery or prices that the site settings don't back up. Contact and payment values stay settings-driven.
