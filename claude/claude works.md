# Claude works

What Claude did, what is live, and what is waiting for the owner. Newest first.
**Owner or Manus: put new orders in a file named `next task` (any ending, in the repo root or in `claude/`).** Claude reads it at the start of every session and follows it. Live data, settings, payments and deletions still need the owner's clear yes for that exact change. Never put passwords, keys or customer data in it.

## 2027-01-01 (second round): 20,000+ customers, and the whole site checked on 14 screen sizes

**Status: live on trynext.shop since 2027-01-01 23:34 UTC (commit `6460937`, pull request 184).**
Checked on the live site, viewing only: home, About, cart, shop, beauty, design studio and privacy page at 320, 390, 820 and 1366 px and on a sideways phone. 20,000+ shows, nothing is wider than the screen, the WhatsApp button does not cover the cart bar, no page error.

### 20,000+ customers
- On the owner's word, the site says **20,000+ Happy Customers**: homepage top, homepage numbers, trust badges and the About page. It follows the text of trust badge 4 in Admin > Designer, so it can be changed there. The old built-in "5,000+" is now read as "20,000+"; no database value was changed.
- The homepage no longer says "79 orders placed" next to it, and no longer says "last order today" when the last order was days ago.

### Faults found and fixed
- **Cart on a phone: the WhatsApp button covered the total price**, and "back to top" covered the bar. In the design studio "back to top" covered "Add to cart". Now these buttons move above any bar at the bottom.
- The WhatsApp button lay on top of the menu, filters and pop-ups. Now it goes behind them. It is gone from the admin panel, where it covered numbers and buttons.
- **Sideways phone: the cart's "Checkout Now" was below the screen**, and the design tools panel had no room for "Upload". Both fixed.
- Smallest phones (320 px): menu button, search button, "Go" and "Apply" were partly outside the screen; the spin wheel was cut off. Fixed.
- iPhone and iPad zoomed in when a field was tapped. Fixed on all fields.
- Hero on a sideways phone: big hole after "We Craft". Fixed.
- The X of the top bar lay on the moving text. Fixed.
- Text of 8 to 10 px on shop pages is now about 11 px. Small buttons (sizes, filters, "Clear Cart", "Auto-detect", close) are bigger.
- Terms, privacy, Google data and `llms.txt` showed e-mail addresses on another domain. Terms and privacy now show the address from the admin settings; the other two point to the contact page.
- Cart said "Free Returns", but the return policy covers return costs only for faulty items. It now says "7-Day Returns".
- Admin on a tablet: product names on the beauty and hamper price page were squeezed away. Fixed.

### How it was checked
- 35 pages at 320, 360, 430, 600, 768, 820, 1024, 1366, 1920 and 2560 px and sideways phones, both themes: nothing wider than the screen, no cut text, no page error.
- 9 menus and pop-ups on a small phone and a sideways phone. All 225 links inside the site open a real page.
- 26 admin pages at phone, tablet and desktop size with pretend data. The real admin panel was not opened.
- Not checked: real phones.

## 2027-01-01: General restored and improved, 3D Dynamic built new

**Status: live on trynext.shop since 2027-01-01 22:22 UTC (commit `59dab60`).** General is the theme customers see. 3D Dynamic is there too, but switched off.
Checked on the live site, viewing only: six pages in both themes at phone and desktop size, photos on home, shop and beauty, the cart with two tabs, and the API. No fault found. The one photo that could not be checked is the picture of `/hampers/surprise-gifts`: it is on an outside site (postimg) that the test machine cannot reach.

### General theme (the live one)
- The homepage is again the one from before the redesign: same sections, same order, same words, with the turning "You Imagine, We Craft Hoodies / T-Shirts / Mugs…" line back.
- Hero: six real products. Each card turns from the blank product to the printed one. On a phone all six fit under the buttons.
- New: a round table of products that turns (drag, swipe, arrows, keyboard), and gift hampers that slide sideways in 3D.
- The "sale ends in" clock now appears only when a real end date is set in the admin panel.

### 3D Dynamic theme (off; switch on in Admin > Theme)
- The old version is removed. The new one uses the shop's own photos with real depth, on a lit stage.
- A stage on 25 kinds of pages: shop, hampers, beauty, magazine, sale, landing pages, cart, login, help and policy pages. Products can be turned on their own page. Checkout and the design studio stay calm.
- Works with a finger and never blocks scrolling. Old phones get the same photos without 3D.

### Faults fixed on the whole site
- Photos that had loaded were sometimes never drawn, so the customer saw an empty card. Worst on the beauty page: this is very likely why its photos "were not there". Cause: a photo setting (`decoding="async"`) on 49 photos. Removed, and a test keeps it out.
- With the shop open in two tabs, going back to the first tab emptied the saved cart. Now all tabs share one cart. Same for the wishlist and the beauty and hamper lists.
- Google landing pages (custom T-shirt, hoodie, mug, corporate gift…) had no menu, cart or footer. Now they have.
- "Ask on WhatsApp" on the mug and drinkware pages did nothing. Now it opens WhatsApp.
- A slow product photo turned into "Photo coming soon". Now our own copy of the photo appears.
- Sections stayed empty while scrolling fast, and the sticky parts did not stick. Both fixed.
- Headings of login, sign-up, cart, tracking, wishlist, account, referral and password pages were hidden under the menu.
- Small buttons on phones are bigger; the hamper builder loads light photos; one WhatsApp button instead of two circles.

### How it was checked
- All 34 kinds of pages at 320, 390, 768 and 1280 px in both themes in a test browser: nothing wider than the screen, no broken photo, no page error.
- Every product photo on the main pages was checked in screenshots, to see that it is really drawn and not only loaded.
- Two tabs: items added in both stay in the cart.
- Real clicks in that browser: menu, search, product, cart, checkout page (no order was sent), drag, arrows, pause, WhatsApp link.
- Not checked: real phones. Please try both themes on yours.

## Backups
- Site before the redesign: commit `c9653131`. Redesigned homepage: commit `bc5feadf`. Both are on `main` in GitHub. Details and how to restore: `claude/themes.md`.

## Waiting for the owner
1. "35% OFF, 1st order" banner: there is no code behind it. Give a real code or new words.
2. "20,000+ customers" is on the site on your word. Keep the proof: the website itself has recorded 79 orders. "98% satisfaction" is still not confirmed: prove it or change it in Admin > Designer, trust badge 4.
3. Flash sale: set an end date in the admin panel if you want the clock.
4. `/hampers/surprise-gifts` has test contents. Fill it in or switch it off in the admin panel.
5. E-mail values on Render, so order mails are sent. Newsletter addresses are saved, but there is no sending tool yet.
6. Beauty: check every price against your buying price, and the licence rules for selling cosmetics.
7. Resubmit the sitemap in Search Console. Release the mobile app again to get the WhatsApp fix there.
8. Try 3D Dynamic on your phone with the preview button, then decide.
9. Social names: the footer links (admin settings) say `trynexlifestyle`, the Google data in `index.html` says `trynextlifestyle`. Tell Claude which one is yours, and check that the e-mail address in Admin > Settings is one you can read.

## Older reports
`claude/claude dec 31 updates.md`, `claude/reports.md`.
