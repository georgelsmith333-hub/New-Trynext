# Claude Dec 31 updates

For the owner and Manus. Updated 2026-12-31 (UTC). "Live" means checked on trynext.shop. "In this update" means finished and tested, and live once the pull request with this version of the file is deployed. Nothing is only on a local computer.

## 0. Things that looked working but were not (1 January 2027, in this update)

| Was broken | Now |
| --- | --- |
| WhatsApp buttons on product cards, Beauty, Hampers, Bulk Orders, Contact, Checkout, FAQ, Account and Track Order (and in the mobile app code) used the number without the country code 88, so WhatsApp could not open the chat. | All use one helper that adds it. A test checks every link. |
| A free-delivery code was accepted, but checkout still showed and charged the delivery fee in its total. | The total and the 25% advance include free delivery. The code is priced again if the bag changes. |
| Two prizes on the spin wheel gave nothing, because orders of 1,500 taka already ship free. | They are now 5% and 10% off. |
| No "Forgot password" link. The server said that it sent an email, but it never did. | New pages `/forgot-password` and `/reset-password`. If email is not set up, the page says so and offers WhatsApp. In Admin > Customers, open a customer and press "Copy a password reset link". |
| The offers tab showed invented combos ("Mega Combo Pack") that could not be bought at that price. | Only products that are really reduced, with a button that orders at that price. |
| The sale page showed three featured products at full price. | All really reduced products, biggest cut first. |
| Two pop-ups had invented countdowns ("cart reserved for 10:00"). | Removed. A code is shown only if it works. |
| "Tell me when it is back" always said yes and nothing happened. | The request is saved, you get a Telegram message, and customers get an email when stock returns (if email is set up; otherwise Telegram tells you how many to message). |
| The reminder about an unfinished design never appeared. | It looks in the right place. |
| Anyone could read the name, email and phone of a referral owner. | Only the signed-in owner sees them. |
| Referral QR "download" did not download. | It does, and no outside service is used. |
| The Facebook sign-in button did nothing. | Hidden until you save a Facebook App ID. |
| uPay was advertised, but you have no uPay number. Rocket works and was missing. | Names come from the numbers in Admin > Settings. |
| Admin "Ping Google" used an address that Google closed in 2023. | "Send pages to Bing" sends the whole sitemap through IndexNow. |
| The Google Analytics ID field in Admin did nothing. | A different ID saved there also receives visits. |

**Only the owner can do these:**

1. Email: `SMTP_HOST`, `SMTP_USER` and `SMTP_PASS` in Render. Without them no order, reset or back-in-stock email is sent.
2. The home banner "Claim Your Bonus, 35% OFF, 1st order only" has no discount behind it. Create that code in Admin > Promo Codes, or change the banner text.
3. "5,000+ happy customers" and "98%": the shop database has about 79 orders. Use numbers that you can prove.
4. The hamper "surprise-gifts" has a picture link as its description and items named 1, 2, 3. Edit it in Admin > Hampers.
5. The newsletter collects emails, but the site has no tool to send them. Export the list in Admin > Newsletter.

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
  - **Beauty: all 123 products have a real pack photo.** 111 come from Open Beauty Facts and 12 from the brands' own websites (chosen by the owner on 1 January, credited on each item page). The brands own those 12 pictures: if one asks, replace it with your own photo in Admin > Beauty & Hamper Prices.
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
