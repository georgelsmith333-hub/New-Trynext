# Claude Dec 31 updates

For the owner and Manus. Written 2026-12-30 (UTC). "Live" means checked on trynext.shop. "In the PR" means finished and tested, live after the pull request that contains this file is merged and deployed; the last section says how to check.

## 1. Why products were slow, and the fix (in the PR)

Measured on the live site: every product, category and settings request took 0.4-1.4 seconds, and the first product appeared after about 2.5 seconds on a first visit.

| Cause | Fix |
| --- | --- |
| The Cloudflare copy of the product list was **never used**. The API always sends a normal `Accept-Encoding` header and our gateway treated it as unsafe, so every request went to the server in Oregon, USA. | The gateway accepts that header and stores plain text. |
| Any visitor with a cookie, for example Google Analytics, was refused the copy. That is nearly everybody. | Cookies are removed before a public read, so they no longer matter. Logged-in and admin requests still skip the copy. |
| The copy expired after 60 seconds, and one location has few visitors. | An older copy (up to 6 hours) is shown at once and refreshed behind the scenes. Checkout still checks price and stock on the server. |
| Product photos load from Cloudflare's development address (`r2.dev`), which is rate-limited and not cached. | Photos load from `trynext.shop/media/...` and stay in the edge cache. |

After an admin edit, the first visitor in a location can see the old data once.

## 2. Pages

- **Live:** `/beauty` (68 products), `/hampers` (25 mixed hampers and the 4 older ones), `/bulk-orders` with 15% from 20 pieces and up to 25% from 100, 58 source-managed articles, 22 corrected sentences in older posts, test post removed. Live sweep as Googlebot: 178 addresses, 0 problems.
- **In the PR:** prices, a page for each beauty product (for searches such as "COSRX snail mucin price in Bangladesh"), link previews with their own picture for both pages.

## 3. Prices (in the PR), please check them

- **Beauty: 52 of 68 have a price.** Each is the middle of prices found in Bangladeshi shops on 2026-12-30. The other 16 show "Price on request" because no reliable local price was found.
- **Hampers: all 25 have a "From" price.** These are estimates based on similar sets in Dhaka gift shops (about 2,500 to 5,900 taka). **They do not know your cost.** Check flowers, cake, balloons and delivery before you accept an order.
- Orders for both go to WhatsApp, so you can confirm or change the price before the customer pays.

## 4. Admin panel (in the PR)

- **New: Beauty & Hamper Prices** (`/admin/catalog-prices`): price, old price, real photo upload, in stock or out, hide, undo, add your own products and hampers. Changes are saved item by item and written to the Activity Log.
- **New: menu search** (Ctrl K).
- **Fixed:** seven pages (Products, Automation, Activity Log, DB Cluster, Live Health, Mockups, AI Developer) went blank when the server sent an incomplete answer. They now show a message.
- **Checked:** all admin pages opened at computer and phone size with a made-up login and sample data. Not checked: real admin data, because Claude has no admin login.

## 5. Google and social

- Every address in the sitemap gives Googlebot its own title, description, one heading, links and canonical address, and link previews work without JavaScript.
- 1,000+ keywords is a direction, not something anyone can promise. The site now covers custom clothing, bulk and reunion orders, gifts, beauty, men's grooming, hair and festivals, in English and Bangla.
- Articles were written for people, with facts checked against the business answers. No tool can prove "100% human", and Google does not ask for that. It asks for useful, honest pages.

## 6. Needs the owner

1. Real photos of products and hampers: upload them in the new admin page.
2. Check the prices in section 3.
3. Confirm the licence position for selling cosmetics (Drugs and Cosmetics Act 2023, DGDA).
4. In Google Search Console: submit `https://trynext.shop/sitemap.xml` again.
5. Live hamper 4, "Surprise", has items named 1, 2 and 3. Please rename them in Admin > Gift Hampers.

## 7. For Manus

- Please review this file and the pull request. Do not change `functions/api/[[catchall]].ts` or `functions/_media.ts` without running `functions/api-cache.test.ts`.
- The two files the owner mentioned ("trynext frontend polish and motion" and "trynext premium full-stack") are not in the repository. Please push them.
- Never list the whitening creams that were banned for mercury. A test blocks the known names.

## How to check that the PR is live

- `https://trynext.shop/beauty/cosrx-snail-96` opens and shows a price.
- `https://trynext.shop/api/products?limit=24` opened twice returns the header `x-trynext-edge-cache: HIT`.
