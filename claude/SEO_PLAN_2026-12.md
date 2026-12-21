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

---

# Playbook: being found and recommended everywhere (Google, AI assistants, other places)

Nobody can guarantee the first place. These are the things that actually decide it, in order of impact. Items marked OWNER need the owner or Manus (no secrets); items marked CLAUDE are source work.

## A. Google search
1. OWNER: verify the site in Google Search Console and submit `https://trynext.shop/sitemap.xml`. Without this Google may crawl slowly and nobody can see what is wrong.
2. OWNER: create a Google Business Profile (name, address or service area, phone from Site Settings, hours, category "custom clothing / print shop"). This drives "near me" and "in Dhaka" searches and the map box.
3. OWNER: Google Merchant Center (free): add `https://trynext.shop/api/feeds/google-products.xml` as the product feed. CLAUDE built this feed (PR with this note). It puts products into Google's free Shopping listings and image results. Needs the owner's Google account; Claude can't do it.
4. CLAUDE: richer Product data (shipping and return details), per-category pages with unique text, Bengali titles, image alt text, faster first load (see "Next" above).
5. OWNER: real reviews. Ratings only count if they are real; ask delivered customers for a Google review and a Facebook review.

## B. Being recommended by AI assistants (ChatGPT, Gemini, Perplexity, Claude, Copilot)
AI tools answer from pages they can read and from sources they trust. What helps:
1. Already done: `llms.txt` describes the business; AI crawlers are allowed in `robots.txt`; the site exposes clear structured data. CLAUDE: keep `llms.txt` accurate and add the new landing pages and the product feed to it.
2. Be named on other trusted sites (this matters most for AI): Facebook page, Instagram, YouTube, LinkedIn page, Google Business Profile, Bangladeshi business directories, local news or blog mentions, creator and customer posts. OWNER: make sure the business name, website and description are written the same way everywhere.
3. Clear, factual answer pages: FAQ answers on landing pages and guides (what it costs, how long delivery takes, how to order). CLAUDE: more guides written as direct answers.
4. Reviews on third-party sites (Google, Facebook). AI tools quote these.
5. Wikipedia/Wikidata are not realistic for a new shop; skip them.

## C. Other places
1. Facebook and Instagram shops: the same product feed can be used for catalogue ads (needs the owner's Meta account).
2. Bing Webmaster Tools: import from Search Console in one click; feeds Bing, Copilot and DuckDuckGo.
3. Pinterest and YouTube for design and gift ideas: link back to the landing pages.
4. Marketplaces (for example Daraz) only as an extra channel, with the brand name and site link kept consistent.

## D. What not to do
Buying links, fake reviews, hidden keyword text, copying competitors' text, or promising delivery or prices the settings don't back. These get sites penalised and make AI tools trust the site less.

## E. How to measure
Monthly: Search Console clicks, impressions and top queries; Merchant Center item status; a handful of test questions asked to AI assistants ("best custom t-shirt shop in Bangladesh") and whether Trynext is named. Send these numbers as a sanitized file and Claude will adjust the plan.
