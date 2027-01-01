# Claude Dec 31 updates

For the owner and Manus. Updated 2026-12-31 (UTC). "Live" means checked on trynext.shop. "In this update" means finished and tested, and live once the pull request with this version of the file is deployed. Nothing is only on a local computer.

## 1. Why products were slow, and the fix

Before: every product, category and settings request took 0.4-1.4 seconds. **Live now:** repeat requests come from the nearby Cloudflare copy (`HIT`) in about 0.2-0.35 seconds, measured from the test computer.

| Cause | Fix |
| --- | --- |
| The Cloudflare copy of the product list was **never used**. The API always sends a normal `Accept-Encoding` header and our gateway treated it as unsafe, so every request went to the server in Oregon, USA. | The gateway accepts that header and stores plain text. |
| Any visitor with a cookie, for example Google Analytics, was refused the copy. That is nearly everybody. | Cookies are removed before a public read, so they no longer matter. Logged-in and admin requests still skip the copy. |
| The copy expired after 60 seconds, and one location has few visitors. | An older copy (up to 6 hours) is shown at once and refreshed behind the scenes. Checkout still checks price and stock on the server. |
| Product photos load from Cloudflare's development address (`r2.dev`), which is rate-limited and not cached. | Photos load from `trynext.shop/media/...` and stay in the edge cache. Live: all 70 photos load. |
| Each photo is 1600 pixels and about 284 KB, too heavy for a small card on a phone. | **Live:** a 640 pixel copy for cards, about 19 KB each. The product page still shows the full photo. |
| The gift hamper list was not kept in the edge copy. | **Live:** it is. |

After an admin edit, the first visitor in a location can see the old data once.

## 2. Pages

- **Live:** `/beauty` (68 products), `/hampers` (25 mixed hampers and the 4 older ones), `/bulk-orders` with 15% from 20 pieces and up to 25% from 100, 58 source-managed articles, 22 corrected sentences in older posts, test post removed, prices, and a page for each beauty product (for searches such as "COSRX snail mucin price in Bangladesh"). Live sweep as Googlebot: 246 addresses, 0 problems, no duplicate titles.
- **Live:** all drawn product pictures are deleted.
  - **Beauty: 123 products, 111 with a photo of the real pack** (27 added on 1 January), each checked by eye, cut out and placed on a clean background at 900 pixels. Twelve have no free photo yet and are listed by name under "Also on request": Missha Sun Milk, COSRX Snail 96, Snail 92 and Pimple Patch, Anua Niacinamide + TXA, Some By Mi Miracle Toner, Maybelline Colossal Kajal, Lakmé Eyeconic Kajal, Rimmel Stay Matte, Lafz Onion Oil, Meril Petroleum Jelly, Gatsby Spiky Edge. Upload your own photo in Admin > Beauty & Hamper Prices and the product moves into the picture grid.
  - Three names were changed to match the pack in the photo: NIVEA MEN Deep Face & Beard Wash, Garnier Men AcnoFight Wasabi Brightening Foam, Set Wet Sport Extreme Styling Gel.
  - The pack photos come from Open Beauty Facts, a free photo database. Its CC BY-SA licence asks for a credit, so please keep the small credit line.
  - **All 25 hampers have a picture:** 5 AI hamper pictures and 20 free-licence Unsplash photos of the flowers, cake or gift. The page says that they show the mood, not a finished hamper. Replace them with photos of your own hampers when you can.
- **Live: new homepage.** Moving wall of your real products (with a pause button), products by category without leaving the page, a live preview where the customer types a name and sees it on a T-shirt, hoodie or mug and then continues in the Design Studio, a hamper row, and one offer banner. Three heavy dark banners and repeated sections are off by default. You can turn them on again in Admin > Page Builder.
- **Fixed and live:** "Add text" in the Design Studio gave the text the same colour as the shirt, so it could not be seen.

## 3. Prices (live), please check them

- **Beauty: 60 of 123 have a price** (52 before this update). Each is the middle of prices found in Bangladeshi shops on 2026-12-30. The others show "Price on request" because no reliable local price was found.
- **Hampers: all 25 have a "From" price.** These are estimates based on similar sets in Dhaka gift shops (about 2,500 to 5,900 taka). **They do not know your cost.** Check flowers, cake, balloons and delivery before you accept an order.
- Orders for both go to WhatsApp, so you can confirm or change the price before the customer pays.

## 4. Admin panel (live)

- **New: Beauty & Hamper Prices** (`/admin/catalog-prices`): price, old price, real photo upload, in stock or out, hide, undo, add your own products and hampers. Changes are saved item by item and written to the Activity Log.
- **New: menu search** (Ctrl K).
- **Fixed:** seven pages (Products, Automation, Activity Log, DB Cluster, Live Health, Mockups, AI Developer) went blank when the server sent an incomplete answer. They now show a message.
- **Checked:** all admin pages opened at computer and phone size with a made-up login and sample data. Not checked: real admin data, because Claude has no admin login.

## 5. Google and social

- **In this update:** when Google opened many older posts quickly, our server hit its limit and some came back as a generic page (45 of 246 in one test). Now the last good copy is used, and if there is none yet, Google is told to try again in 5 minutes.
- Every address in the sitemap gives Googlebot its own title, description, one heading, links and canonical address, and link previews work without JavaScript.
- 1,000+ keywords is a direction, not something anyone can promise. The site now covers custom clothing, bulk and reunion orders, gifts, beauty, men's grooming, hair and festivals, in English and Bangla.
- Article check on 2026-12-31: 58 articles, 317 to 950 words, no stock AI phrases found, and only policy facts and links repeat between articles.
- Articles were written for people, with facts checked against the business answers. No tool can prove "100% human", and Google does not ask for that. It asks for useful, honest pages.

## Themes

Admin > Content > Theme now switches the whole shop between General (the current design, still active) and 3D Dynamic. Nothing is switched on automatically. How it works, the backup commit and how to add themes: `claude/themes.md`.

## 6. Needs the owner

1. Real photos of products and hampers: upload them in the new admin page.
2. Check the prices in section 3.
3. Confirm the licence position for selling cosmetics (Drugs and Cosmetics Act 2023, DGDA).
4. In Google Search Console: submit `https://trynext.shop/sitemap.xml` again.
5. If you want realistic pictures for the other 20 hampers, add Canva AI credits or upload photos.
6. Live hamper 4, "Surprise", has items named 1, 2 and 3. Please rename them in Admin > Gift Hampers.

## 7. For Manus

- Please review this file and the pull request. Do not change `functions/api/[[catchall]].ts` or `functions/_media.ts` without running `functions/api-cache.test.ts`.
- The two files the owner mentioned ("trynext frontend polish and motion" and "trynext premium full-stack") are not in the repository. Please push them.
- Never list the whitening creams that were banned for mercury. A test blocks the known names.

## How to check this update

- `https://trynext.shop/hampers` shows five photo hampers first.
- `https://trynext.shop/api/hampers` opened twice returns the header `x-trynext-edge-cache: HIT`.
