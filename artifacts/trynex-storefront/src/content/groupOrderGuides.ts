import type { EditorialGuide } from "./editorialGuides";
import { FACTS } from "./businessFacts";

export type GuideDraft = Pick<EditorialGuide, "slug" | "title" | "description" | "excerpt" | "category" | "contentMarkdown" | "cover"> & {
  shop: keyof typeof SHOP;
  faqs: Array<[question: string, answer: string]>;
  links?: Array<[title: string, href: string]>;
};

const SHOP = {
  "t-shirts": { id: 1, label: "Shop custom T-shirts" },
  "long-sleeve-shirts": { id: 6, label: "Shop long sleeves" },
  hoodies: { id: 2, label: "Shop custom hoodies" },
  caps: { id: 4, label: "Shop custom caps" },
  mugs: { id: 3, label: "Shop custom mugs" },
} as const;

const PHOTO = "/assets/products/optimized/";
const BULK: [string, string] = ["Plan a bulk order", "/bulk-orders"];

export const makeGuide = ({ shop, faqs, links = [], ...guide }: GuideDraft): EditorialGuide => ({
  ...guide,
  published: "2026-12-30",
  productCategoryIds: [SHOP[shop].id],
  faqs: faqs.map(([question, answer]) => ({ question, answer })),
  relatedLinks: [
    ...links.map(([title, href]) => ({ title, href })),
    { title: SHOP[shop].label, href: `/products?category=${shop}` },
    { title: "Open Design Studio", href: "/design-studio" },
  ],
});

export const GROUP_ORDER_GUIDES: EditorialGuide[] = [
  {
    slug: "reunion-tshirt-guide-school-college-bangladesh",
    title: "School and College Reunion T-Shirts: A Complete Planning Guide",
    description: "Plan reunion T-shirts for your school or college batch in Bangladesh: design, sizes, budget, timeline and payment, step by step.",
    excerpt: "One person usually ends up organising the reunion T-shirts. This guide is for that person.",
    category: "Reunion",
    cover: `${PHOTO}tshirt_leaf.webp`,
    shop: "t-shirts",
    links: [["Reunion T-shirts", "/reunion-tshirt-bangladesh"], BULK],
    contentMarkdown: `A reunion T-shirt does two jobs. It makes the group photo look like one batch, and it is the one thing people keep after the day is over. Both depend on a few decisions made early.

## Start with the date and count backwards

Fix the event date first, then work back from it:

1. **Four weeks before:** agree on the garment, colour and rough budget.
2. **Three weeks before:** share one or two designs in the group and vote. Close the vote on a fixed day.
3. **Two weeks before:** collect sizes and money, then place the order.
4. **One week before:** receive the parcel, count the pieces and check the sizes.

${FACTS.corporateTime} Leaving a spare week costs nothing and saves a lot of phone calls.

## Pick a garment people will wear again

A round-neck cotton T-shirt suits most of the year. For a December or January programme, a [long sleeve](/custom-long-sleeve-bangladesh) or [hoodie](/custom-hoodie-bangladesh) is worth the extra. Our T-shirts come in 100% cotton, and a cotton-polyester blend is also available.

## Keep the design simple

The designs that age well usually have three things: the institution name, the batch year and one symbol that everybody recognises, such as the school gate, a banyan tree or the college monogram. Put the large artwork on the back and a small mark on the left chest. If you want to use an official crest, ask the institution for permission first.

## Names and numbers

Adding a nickname or roll number to each back makes the shirt personal. Keep that list in one spreadsheet with four columns: name, size, print name and paid. Ask everyone to check their own spelling.

## Money

Collect the full amount from each person before you order, not after. Orders are confirmed with an advance and the rest is paid on delivery. Use the [bulk order planner](/bulk-orders) to see a starting estimate, then ask us for the group price.`,
    faqs: [
      ["Is there a minimum quantity for reunion T-shirts?", FACTS.minimum],
      ["Can every shirt have a different name?", "Yes. Send one list with each person’s size and print name. Please check the spelling carefully, because we print exactly what is on the list."],
      ["What if more people join after we order?", "Order a few extra pieces in the common sizes, usually M, L and XL. You can also place a second small order later, since there is no minimum."],
    ],
  },
  {
    slug: "ssc-hsc-batch-tshirt-design-ideas",
    title: "12 SSC and HSC Batch T-Shirt Design Ideas",
    description: "Twelve batch T-shirt ideas for SSC and HSC groups in Bangladesh, from roll-number backs to classroom maps, with tips on what prints well.",
    excerpt: "Twelve ideas your batch can actually use, and what to avoid when you turn them into a print.",
    category: "Reunion",
    cover: `${PHOTO}tshirt_lineart.webp`,
    shop: "t-shirts",
    links: [["Reunion T-shirts", "/reunion-tshirt-bangladesh"], BULK],
    contentMarkdown: `Most batch shirts say the same thing in the same font. A better idea usually comes from something only your batch would understand.

## Ideas for the back

1. **The batch year, very large.** Two or four digits across the shoulders, with every classmate’s name in small type inside the numbers.
2. **The class routine.** Set it out like the real one, but fill the periods with jokes from your year.
3. **A map of the campus.** Simple lines, with the tea stall marked as the most important building.
4. **The attendance sheet.** Every name in a register grid. Leave no one out.
5. **Roll number as a jersey number.** Nickname on top, roll number below.
6. **A cassette, floppy disk or old phone** from the year you passed.

## Ideas for the front

7. **A small left-chest badge** with the batch year and the school initials.
8. **One line your favourite teacher always said.**
9. **A line drawing of the school building** from the main gate.
10. **Coordinates of the campus** in small type. It looks modern and starts conversations.

## Ideas for the sleeve

11. **Section or group name**, such as Science, Commerce or Arts.
12. **The reunion date**, so the shirt also records the day.

## What prints well

- Use thick lines. Very thin strokes can disappear at normal viewing distance.
- Keep names at a readable size. If you have 200 names, use the whole back.
- Choose strong contrast, such as white on navy, cream on bottle green or black on white.
- Send a PNG with a transparent background, or a PDF or vector file if you have one.

Try your favourite in the [Design Studio](/design-studio) before the group vote. A picture on a shirt settles arguments faster than a description does. When the batch agrees, use the [bulk order planner](/bulk-orders) to send us the numbers.`,
    faqs: [
      ["Can you print all our classmates’ names on one shirt?", "Yes. Full names on the back work well up to a certain size. Send the list as text, not as a photo, and we will check that the letters stay readable."],
      ["Can we use our school logo?", "Use it only if your institution allows it. If you are not sure, a drawing of the building or the batch year is a safe choice that still feels personal."],
      ["Can you help us with the design?", "Yes. Send your idea on WhatsApp, even a rough sketch on paper, and we will help you prepare it for printing."],
    ],
  },
  {
    slug: "long-sleeve-reunion-shirts-winter",
    title: "Long Sleeve Shirts for Winter Reunions and Picnics",
    description: "Why long sleeve T-shirts suit December and January reunions and picnics in Bangladesh, and how to plan sizes, colours and prints for a group.",
    excerpt: "Most reunions happen in winter. A long sleeve is often the better buy, and the sleeve gives you extra space to print.",
    category: "Reunion",
    cover: `${PHOTO}longsleeve_waffle.webp`,
    shop: "long-sleeve-shirts",
    links: [["Custom long sleeve Bangladesh", "/custom-long-sleeve-bangladesh"], BULK],
    contentMarkdown: `Reunion season in Bangladesh runs through the cool months. Mornings are cold, afternoons are warm, and a hoodie can be too much by lunchtime. A long sleeve sits in the middle.

## Why groups choose long sleeves

- **One layer for the whole day.** Warm enough for a morning bus, light enough for a football match after lunch.
- **More room to print.** A sleeve can carry the batch year, the event name or a sponsor.
- **It gets worn again.** People reach for a good long sleeve all winter.

## Planning the print

Think of three separate areas:

1. **Left chest:** a small badge with the batch or group name.
2. **Back:** the main artwork or the list of names.
3. **Sleeve:** one short line running down the arm. Keep it under about 20 characters.

Do not fill all three with large artwork. Choose one area to be loud and keep the other two quiet.

## Colours that work for a group

Bottle green, navy, maroon and heather grey look good in photographs and hide dust at a picnic. If your group mixes ages, avoid very bright colours on the whole garment and put them in the print instead.

## Sizing

Long sleeves are less forgiving than T-shirts because the arm length matters. Share the [size guide](/size-guide) in your group and ask people to measure a shirt they already like. If someone is between two sizes, the larger one is usually more comfortable over another layer.

## Price and timing

Single long sleeves start from ৳825 in the current shop. Group prices depend on quantity and print areas, so send us your numbers through the [bulk order planner](/bulk-orders). December is busy for everyone, so an early order is the cheapest kind of insurance.`,
    faqs: [
      ["Can you print on the sleeve?", "Tell us exactly what you want on the sleeve when you ask for a price. We will confirm the position and size for your garment before printing."],
      ["Can we mix T-shirts and long sleeves in one order?", "Yes. Many groups do this so people can choose. Keep the same artwork on both so the group photo still matches."],
      ["How long does a group order take?", FACTS.corporateTime],
    ],
  },
  {
    slug: "university-club-department-tshirts",
    title: "University Club and Department T-Shirts: How to Order Without Stress",
    description: "A practical guide for university clubs, departments and event teams in Bangladesh ordering T-shirts, hoodies and caps for members and volunteers.",
    excerpt: "From volunteer shirts for a fest to a department hoodie, here is how to keep a student order on time and on budget.",
    category: "Groups and Teams",
    cover: `${PHOTO}hoodie_quote.webp`,
    shop: "hoodies",
    links: [BULK, ["Custom hoodie Bangladesh", "/custom-hoodie-bangladesh"]],
    contentMarkdown: `Student orders go wrong in the same three places: too many people approve the design, sizes arrive late, and nobody knows who has paid. Fix those three and the rest is easy.

## Decide who decides

Choose two people. One approves the design, the other handles sizes and money. Everybody else can give opinions, but only until a fixed date.

## Match the garment to the job

- **Volunteers at a fest:** a bright T-shirt with VOLUNTEER large on the back. It should be readable from across a field.
- **Organising committee:** the same design in a different colour, so guests know who to ask.
- **Department or batch wear:** a [hoodie](/custom-hoodie-bangladesh) in 320 or 340 GSM fleece that people will wear all winter.
- **Sports day:** a cotton-polyester blend with name and number.
- **Sponsors and guests:** a [cap](/custom-cap-bangladesh) needs no size list at all.

## Handling sponsors

Ask each sponsor for a vector or high-resolution logo. Agree the order and size of logos in writing before you finalise the artwork. Put sponsor logos on the back or sleeve, not next to the club name.

## Collecting sizes

Use an online form with a dropdown for size, so nobody can type “medium-ish”. Close the form on a fixed date. Then add roughly one spare in every twenty pieces for late members.

## Budget

A student budget goes further when you keep one garment colour, one print position and one design. Every extra variation adds work. If money is tight, drop the second print area before you drop the fabric quality.

When you are ready, fill in the [bulk order planner](/bulk-orders). It builds a message with your quantity, product and date that you can send us on WhatsApp.`,
    faqs: [
      ["Do you print for small clubs?", "Yes. There is no minimum order, so a committee of eight people can order eight pieces."],
      ["Can we get an invoice for our department?", "Yes. We provide a tax invoice for corporate and institutional orders. Tell us the exact name and address that should appear on it."],
      ["Can committee and volunteer shirts be different colours?", "Yes. Send a separate quantity and size list for each colour so the order stays clear."],
    ],
  },
  {
    slug: "factory-industrial-worker-tshirts-bulk-order",
    title: "Factory and Industrial Staff T-Shirts: A Bulk Buying Guide",
    description: "How factories and industrial companies in Bangladesh can order branded staff T-shirts and caps in bulk: fabric, colours, sizes, invoices and timing.",
    excerpt: "Uniform T-shirts for a factory floor need different decisions from T-shirts for an event.",
    category: "Corporate",
    cover: `${PHOTO}cap_logo.webp`,
    shop: "t-shirts",
    links: [BULK, ["Corporate gifts and wear", "/corporate-gift-dhaka"]],
    contentMarkdown: `A T-shirt worn eight hours a day and washed several times a week has a harder life than one worn once at an event. Choose for that life.

## Fabric first

- **100% cotton** breathes well and is comfortable in heat.
- **Cotton-polyester blend** dries faster and holds its shape through frequent washing. Many teams prefer it for daily work.

Order one or two sample pieces, let supervisors wear and wash them for a week, then decide. There is no minimum order, so sampling is easy.

## Use colour to organise people

One colour per department is the simplest visitor-friendly system there is. For example, navy for production, grey for maintenance, green for safety officers and orange for trainees. Keep the same logo and position on all of them.

A branded T-shirt is ordinary clothing. It does not replace certified protective or high-visibility equipment where your site requires it.

## Logo placement

Left chest for the company logo, back for a large department name. Avoid big prints on the stomach area, where tools and aprons rub.

## Sizes for hundreds of people

Collect sizes by department, not in one long list. A supervisor can check 40 names. Nobody can check 600. Add spare pieces for new joiners, so you do not need an urgent order every month.

## Paperwork and payment

We provide a tax invoice for corporate orders. New corporate clients pay a 30% advance, and the balance is due on delivery. Bank transfer is available for companies. ${FACTS.corporateTime}

## Reordering

Keep the approved artwork file, garment colour and print size in one folder. When you order again, ask for the same specification, so the new shirts match the old ones.

Send your numbers through the [bulk order planner](/bulk-orders) and we will reply with a price for that exact quantity.`,
    faqs: [
      ["Do you accept large factory orders?", "Yes. Tell us the quantity, garment, colours and delivery date. We will confirm the price and a realistic schedule before you pay any advance."],
      ["Can we order a sample first?", "Yes. There is no minimum order, so you can buy one piece, wash it and check the print before you place the full order."],
      ["Can deliveries go to more than one address?", "Tell us every delivery address when you ask for a price. We deliver across all 64 districts, and we will include the split delivery in the quotation."],
    ],
  },
  {
    slug: "office-corporate-tshirts-order-guide",
    title: "Office T-Shirts People Actually Wear: A Corporate Order Guide",
    description: "Order branded office T-shirts, hoodies and caps in Bangladesh that your team will wear after the event, with tips on logo size, colours and invoices.",
    excerpt: "The best company T-shirt is one an employee chooses on a Friday. Small logos and good fabric do most of the work.",
    category: "Corporate",
    cover: `${PHOTO}longsleeve_corporate.webp`,
    shop: "t-shirts",
    links: [["Corporate gifts in Dhaka", "/corporate-gift-dhaka"], BULK],
    contentMarkdown: `Look in any wardrobe and you will find a company T-shirt that was worn once. It usually has a huge logo, a slogan and a stiff fabric. The fix is not a bigger budget.

## Make the logo smaller

A left-chest logo about 7 to 9 cm wide looks confident. A logo across the whole chest looks like advertising, and people do not like being advertisements on their day off.

## Use one of your brand colours, not all of them

Pick a neutral garment such as black, white, navy or grey. Let the logo carry the brand colour. This also makes it simple to match a later order.

## Give people a reason to keep it

- A line about the project the team finished together
- The year and the office city in small type inside the back neck area
- A drawing connected to your work, instead of the slogan

## Choose by occasion

- **Annual picnic:** T-shirts, or long sleeves in winter
- **New joiner kit:** T-shirt, mug and cap in one box. See our [gift hampers](/hampers).
- **Client gift:** a [custom mug](/custom-mugs-bangladesh) is safe, because nobody needs to know a size
- **Year-end reward:** a 320 or 340 GSM [hoodie](/custom-hoodie-bangladesh)

## What we need from you

1. Logo in vector format (AI, SVG or PDF), or the largest PNG you have
2. Quantity and size list
3. Garment colour
4. Delivery address and the date you need it
5. Company name and address for the invoice

We provide a tax invoice. New corporate clients pay a 30% advance. ${FACTS.corporateTime}

You can also start small. Order one piece, pass it around the office, and place the full order when everybody is happy.`,
    faqs: [
      ["What is the minimum corporate order?", "One piece. You get 15% off from 20 pieces, but you can start with a single sample."],
      ["Do you give a VAT invoice?", "Yes. We provide a tax invoice for corporate orders. Send us the billing name and address before we prepare it."],
      ["Can you deliver to branch offices?", "Yes. We deliver to all 64 districts. Send the quantity and size list for each branch separately."],
    ],
  },
  {
    slug: "how-to-collect-tshirt-sizes-group-order",
    title: "How to Collect T-Shirt Sizes for a Group Without Mistakes",
    description: "A simple method for collecting T-shirt sizes for a reunion, office or club order, with a sheet layout and advice on spare pieces.",
    excerpt: "Wrong sizes are the most common problem in a group order. They are also the easiest to prevent.",
    category: "Order Tips",
    cover: `${PHOTO}tshirt_motivational.webp`,
    shop: "t-shirts",
    links: [["Size guide", "/size-guide"], BULK],
    contentMarkdown: `Ask a group chat “what size are you?” and you will get jokes, voice notes and eleven people who never answer. Use a method instead.

## Measure a shirt, not a person

Size letters differ between brands. A brand’s L can be another brand’s M. So ask people to do this:

1. Take a T-shirt that already fits well.
2. Lay it flat on a bed.
3. Measure across the chest, from armpit to armpit.
4. Compare that number with our [size guide](/size-guide).

This takes two minutes and removes nearly all guessing.

## Use one sheet with fixed columns

- Name
- Phone number
- Size (choose from a list)
- Name to print, if any
- Paid: yes or no

Share it as a form, not as an editable file. In a shared file, somebody will delete a row by accident.

## Set one deadline

Announce it twice. After the deadline, people who have not answered get L. Say this in advance. You will be surprised how quickly the replies arrive.

## Order spares

For 50 people, two or three spare pieces are sensible. Choose the sizes your group uses most, and leave one of them without a printed name.

## Check before you send

- Does the total of all sizes equal the number of people?
- Is each name spelled the way that person writes it?
- Did somebody read the list aloud while another person checked it?

## When the parcel arrives

Open it the same day. Count the pieces, check the sizes against your sheet and look at the prints in daylight. ${FACTS.returnWindow}

Ready with your totals? Put them in the [bulk order planner](/bulk-orders) and send the message to us in one tap.`,
    faqs: [
      ["What if someone is between two sizes?", "Choose the larger size for a relaxed fit, or the smaller one for a closer fit. For a group with mixed preferences, going up one size causes fewer complaints."],
      ["Can I exchange a custom shirt if I chose the wrong size?", "Custom-printed items are made for you, so we can only take back faulty or wrong items. Please check measurements before you order."],
      ["Do you have sizes for children?", "Available sizes are listed on each product page. If you need children’s sizes for a family event, ask us on WhatsApp before you collect the money."],
    ],
  },
  {
    slug: "dtf-printing-explained-bangladesh",
    title: "DTF Printing Explained: How Your T-Shirt Print Is Made",
    description: "What DTF (Direct to Film) printing is, how it works on cotton and blended fabric, what artwork it needs and how to look after the print.",
    excerpt: "Trynext prints clothing with DTF. Here is what happens between your file and your finished shirt.",
    category: "Fabric and Print",
    cover: `${PHOTO}tshirt_retro.webp`,
    shop: "t-shirts",
    links: [["Custom T-shirt Bangladesh", "/custom-tshirt-bangladesh"]],
    contentMarkdown: `DTF stands for Direct to Film. Instead of printing on the fabric, the printer prints your design on a special film. The design is then moved to the garment with heat and pressure.

## The process in five steps

1. **Print.** Your artwork is printed on film in full colour, with a white layer behind it.
2. **Powder.** A fine adhesive powder is added while the ink is wet.
3. **Cure.** Heat melts the powder into an even layer.
4. **Press.** The film is placed on the garment and heat-pressed.
5. **Peel.** The film comes away and the design stays on the fabric.

## Why it suits custom orders

- **One piece is as practical as a hundred.** There are no screens to prepare for each colour.
- **It works on dark clothing.** The white layer keeps colours bright on black or navy.
- **It suits different fabrics.** Cotton and cotton-polyester blends can both be printed.
- **Detail and gradients are possible,** so photos and illustrations reproduce well.

## What it feels like

A DTF print sits on top of the fabric. You can feel it with your finger, and a large solid block feels heavier than line art. If you want a lighter feel, choose a design with open spaces instead of a full rectangle.

## Preparing your file

- PNG with a transparent background, or a PDF or vector file
- About 300 DPI at the real print size. For a 25 cm wide design, that is around 3,000 pixels.
- No very thin lines or tiny text
- Remove the white box around a logo, unless you want it printed

## Looking after it

Wash inside out in cold water, avoid bleach, dry in the shade and never iron directly on the print. Our [care guide](/blog/care-guide-custom-printed-tshirts) has the details.

You can place your artwork on a garment in the [Design Studio](/design-studio) and see how the size looks before you order.`,
    faqs: [
      ["What printing method does Trynext use on clothing?", FACTS.printAnswer],
      ["Can you print a photo on a black T-shirt?", "Yes. DTF prints a white layer under the colours, so a photo can stay bright on dark fabric. Use a sharp, well-lit original."],
      ["Does DTF work for a single piece?", "Yes. No screens are needed, so one custom T-shirt is a normal order for us."],
    ],
  },
  {
    slug: "320-vs-340-gsm-hoodie-guide",
    title: "320 GSM or 340 GSM Hoodie: Which Should You Choose?",
    description: "What GSM means and how to choose between a 320 GSM and a 340 GSM custom hoodie for winter in Bangladesh, group orders and gifts.",
    excerpt: "We offer both weights. The difference is small on paper and noticeable on a cold morning.",
    category: "Fabric and Print",
    cover: `${PHOTO}hoodie_essential.webp`,
    shop: "hoodies",
    links: [["Custom hoodie Bangladesh", "/custom-hoodie-bangladesh"], BULK],
    contentMarkdown: `GSM means grams per square metre. It tells you how heavy a fabric is. A higher number means more fabric in the same area, which usually feels thicker and warmer. It does not measure softness or print quality.

Trynext hoodies are available in 320 GSM and 340 GSM fleece.

## Choose 320 GSM if

- You will wear it in Dhaka or Chattogram, where winter is short and afternoons are warm
- You travel by bus or motorbike and take layers on and off
- You are ordering for a large group with different preferences
- You want something easier to pack

## Choose 340 GSM if

- You live in the north or in Sylhet, or you start your day before sunrise
- You like a heavier, more structured hoodie
- The hoodie is a gift and you want it to feel substantial in the hand

## What matters as much as GSM

**Fit.** A hoodie that is slightly loose traps warm air and allows a T-shirt underneath. Check the [size guide](/size-guide) and measure one you already own.

**Print size.** A very large solid print makes the front stiffer. Line art and open designs keep the fabric soft.

**Colour.** Black, navy and grey hide everyday marks. Cream looks beautiful in photographs and needs more careful washing.

## For a group order

Pick one weight for everybody. Mixing weights means mixing colours slightly, because fabric rolls differ. If you cannot decide, buy one of each as samples and let the group vote with their hands.

Hoodies start from ৳1,299 in the current shop. The weight you want may not be listed on every product, so write “320 GSM” or “340 GSM” in your message and we will confirm availability before you pay.`,
    faqs: [
      ["Which hoodie weights do you offer?", "Both 320 GSM and 340 GSM fleece. Tell us which one you prefer when you order, and we will confirm availability for your size and colour."],
      ["Is a higher GSM always better?", "No. It is heavier and usually warmer. For a short, mild winter, a lighter hoodie can be the more useful one."],
      ["Can you print on both weights?", "Yes. We use DTF printing on both, so the same artwork works on either hoodie."],
    ],
  },
  {
    slug: "cotton-vs-polyester-custom-printing-fabric",
    title: "Cotton or Cotton-Polyester? Choosing a Custom T-Shirt Fabric",
    description: "Compare 100% cotton with a cotton-polyester blend for custom T-shirts in Bangladesh: comfort, drying, washing, printing and group orders.",
    excerpt: "Both fabrics are available at Trynext. The right one depends on how the shirt will be used.",
    category: "Fabric and Print",
    cover: `${PHOTO}tshirt_floral.webp`,
    shop: "t-shirts",
    links: [["Custom T-shirt Bangladesh", "/custom-tshirt-bangladesh"]],
    contentMarkdown: `Our T-shirts come in 100% cotton, and we also offer a cotton-polyester blend. Neither is better in every situation.

## 100% cotton

**Good at:** comfort in heat, a natural feel, everyday wear. Cotton absorbs moisture and lets air through, which matters for most of the year here.

**Watch out for:** it wrinkles, takes longer to dry and can shrink a little if you wash it hot.

**Choose it for:** gifts, casual wear, reunions, family events and anything worn close to the skin all day.

## Cotton-polyester blend

**Good at:** drying quickly, keeping its shape and resisting wrinkles. It copes well with frequent washing.

**Watch out for:** it can feel warmer on a humid afternoon and less natural against the skin.

**Choose it for:** staff shirts, sports teams, volunteers and travel.

## Does the fabric change the print?

We use DTF printing, which works on both. The design is pressed onto the surface, so colours look similar on either fabric. What changes is how the shirt around the print feels and behaves.

## A quick way to decide

1. Will it be worn in the sun for hours? Cotton.
2. Will it be washed three times a week? Blend.
3. Is it a present? Cotton.
4. Does it need to dry overnight in the rainy season? Blend.
5. Still unsure? Cotton is the safer choice for most people.

## For groups

Buy one sample of each, wash both twice, and compare. This small step has saved many organisers from an awkward decision. There is no minimum order, so a sample is just a normal order.

Write your fabric preference in the order note or tell us on WhatsApp, and we will confirm it for your size and colour.`,
    faqs: [
      ["Are your T-shirts 100% cotton?", "Yes, 100% cotton T-shirts are available. We also have a cotton-polyester blend for people who want faster drying and easier care."],
      ["Which fabric is better for summer?", "100% cotton is usually more comfortable in hot weather, because it absorbs moisture and lets air pass through."],
      ["Will a cotton T-shirt shrink?", "Cotton can shrink slightly, especially in hot water. Wash it cold and dry it in the shade to keep the change small."],
    ],
  },
  {
    slug: "care-guide-custom-printed-tshirts",
    title: "How to Wash a Printed T-Shirt So the Print Lasts",
    description: "Simple washing, drying and ironing rules for DTF printed T-shirts and hoodies, written for hand washing and machines in Bangladesh.",
    excerpt: "Cold water, inside out, no direct iron. These three habits do most of the work.",
    category: "Fabric and Print",
    cover: `${PHOTO}tshirt_space.webp`,
    shop: "t-shirts",
    links: [["How DTF printing works", "/blog/dtf-printing-explained-bangladesh"]],
    contentMarkdown: `Heat and rubbing are what wear out a print. Everything below is about reducing those two.

## The first wash

Wait at least 24 hours after you receive the garment. Wash dark colours separately the first time.

## Washing by hand

1. Turn the garment inside out.
2. Use cold water and a mild detergent.
3. Soak for a short time, not overnight.
4. Do not scrub the printed area with a brush or rub it against itself.
5. Press the water out gently. Do not twist the print.

## Washing in a machine

- Inside out, cold water, gentle cycle
- Do not wash it with jeans, zips or towels
- Avoid bleach and strong stain removers
- Do not overfill the drum

## Drying

Hang it inside out in the shade. Strong sun fades fabric and dries the print unevenly. Avoid a hot tumble dryer.

## Ironing

Iron inside out on a low setting. Never put the iron directly on the print. If you need to iron the front, put a thin cotton cloth over the design first and keep the iron moving.

## Storage

Fold loosely with the print facing out, or put a piece of plain paper between the printed sides. Do not leave a folded print under a heavy pile in a hot cupboard.

## Stains near the print

Treat the fabric from the back with a little detergent and cool water, and dab instead of rubbing. If the stain is on the print itself, wipe it with a soft damp cloth.

## If something looks wrong on arrival

If the print is peeling, misplaced or damaged before you have washed it, take a clear photo and message us. ${FACTS.returnWindow}`,
    faqs: [
      ["Can I put a printed T-shirt in a washing machine?", "Yes. Turn it inside out, use cold water and a gentle cycle, and keep it away from zips and rough fabrics."],
      ["Can I iron over the print?", "Not directly. Iron from the inside on a low setting, or put a thin cloth between the iron and the design."],
      ["How long will the print last?", "It depends mostly on washing and heat, so we do not promise a number of washes. Cold water, shade drying and no direct ironing make the biggest difference."],
    ],
  },
  {
    slug: "design-logo-for-screen-printing",
    title: "How to Prepare a Logo for T-Shirt Printing",
    description: "Turn your logo into a clean, print-ready file: formats, resolution, transparent backgrounds, colours and size on a T-shirt, hoodie or cap.",
    excerpt: "A logo from a Facebook page is rarely good enough to print. Here is how to get one that is.",
    category: "Design Tips",
    cover: `${PHOTO}cap_peak.webp`,
    shop: "t-shirts",
    links: [["Office T-shirt guide", "/blog/office-corporate-tshirts-order-guide"], BULK],
    contentMarkdown: `Screens forgive small, blurry images. A T-shirt does not. A few minutes on the file makes a visible difference to the print.

## Find the best original

Look for these, in this order:

1. **Vector file:** AI, SVG, EPS or PDF from the designer. It can be enlarged without losing quality.
2. **Large PNG** with a transparent background, 3,000 pixels wide or more.
3. **Large JPG.** Usable, but the background must be removed.

A screenshot or a profile picture is the last choice. If it is all you have, send it anyway. We can tell you whether it can be redrawn.

## Remove the background

Zoom in on the edges. If there is a white box around the logo, it will print as a white box on a coloured shirt. The [Design Studio](/design-studio) lets you place the logo on a garment, so you will notice this straight away.

## Simplify small details

On a left-chest print of 8 cm, a slogan can shrink to letters 2 mm high. Nobody can read that. Use the simple version of the logo for small prints, and keep the full version for the back.

## Check the colours

- Colours on a phone look brighter than colours on fabric.
- If you have brand colour codes, send them.
- Prepare a light version of the logo for dark garments. A black logo disappears on navy.

## Sizes that usually look right

- Left chest: 7 to 9 cm wide
- Centre chest: 20 to 26 cm wide
- Full back: 26 to 32 cm wide
- Cap front: 8 to 10 cm wide

## Number of colours

We print clothing with DTF, so gradients and many colours are possible. You do not need to reduce the logo to one or two colours for us. A simple logo is still easier to recognise from a distance.`,
    faqs: [
      ["Which file format should I send?", "A vector file such as AI, SVG or PDF is best. A PNG with a transparent background, at least 3,000 pixels wide, also works well."],
      ["Can you redraw a low-quality logo?", "Often, yes. Send what you have on WhatsApp and we will tell you what is possible before you order."],
      ["Do you charge more for a logo with many colours?", "DTF prints full colour in one process, so the number of colours is not the main cost. Print size and quantity matter more."],
    ],
  },
  {
    slug: "photo-tshirt-print-quality-tips",
    title: "Photo T-Shirts: How to Choose a Picture That Prints Well",
    description: "Pick and prepare a phone photo for a custom T-shirt: resolution, light, cropping, background removal and Messenger compression explained.",
    excerpt: "The photo decides most of the result. Here is how to pick the right one from your gallery.",
    category: "Design Tips",
    cover: `${PHOTO}tshirt_sorry.webp`,
    shop: "t-shirts",
    links: [["Custom gift Bangladesh", "/custom-gift-bangladesh"]],
    contentMarkdown: `Almost any recent phone takes photos good enough for a T-shirt. The problems start later, when the picture is sent through a chat app, cropped and sent again.

## Use the original

Messenger and WhatsApp make pictures smaller when you send them as photos. Ask your friend to send it as a **document or file**, or by email. Then open the picture and zoom in on an eye. If it looks sharp there, it will usually print well.

## Look for good light

Daylight from a window or an open shade outside is ideal. Be careful with:

- Strong light behind the person, which makes the face dark
- Yellow indoor light, which changes skin tone
- Heavy beauty filters, which remove the detail a print needs

## Think about the crop

A half-body or shoulder crop usually works better than a full-length picture. Faces should be large enough to recognise from two metres away. For a group, choose a picture where people are standing close together.

## Remove the background, or use it properly

A square photo with a busy background can look like a sticker. You have two good options:

1. Cut out the people and print them without a background.
2. Keep the background and add a clean border, a title or a date, like a film poster.

## Match the shirt to the picture

Dark photos disappear on black shirts. Put them on white, cream or grey. Bright photos look strong on black.

## Ask permission

If the photo shows other people, ask them first. If a professional photographer took it, check that you are allowed to print it.

Open the [Design Studio](/design-studio), upload the picture and look at it at full size. If you have doubts, send us the file and we will tell you honestly whether it is good enough.`,
    faqs: [
      ["Can I use a photo from Facebook?", "You can, but Facebook reduces the quality. Use the original from the phone or camera whenever possible."],
      ["What resolution do I need?", "Aim for about 3,000 pixels on the long side for a large front print. Smaller pictures can work if you print them smaller."],
      ["Can you print a very old family photo?", "Often, yes. Scan it instead of taking a photo of it, and send us the scan so we can check the detail."],
    ],
  },
  {
    slug: "bangla-typography-tshirt-design",
    title: "Bangla Typography on T-Shirts: 9 Rules for a Better Design",
    description: "Design a Bangla text T-shirt that reads well: choosing letters, conjuncts, line breaks, size, colour and checking the final artwork.",
    excerpt: "Bangla letters are beautiful and easy to get wrong in design software. These nine rules prevent the usual mistakes.",
    category: "Design Tips",
    cover: `${PHOTO}longsleeve_stripe.webp`,
    shop: "t-shirts",
    links: [["Pohela Boishakh ideas", "/blog/pohela-boishakh-custom-tshirt-ideas"]],
    contentMarkdown: `Bangla has a horizontal top line, tall vowel signs and joined letters. A layout that works in English often fails in Bangla.

1. **Protect the matra.** The top line joins the word together. Do not space the letters apart, or the line breaks and the word falls to pieces.

2. **Check every conjunct.** Some software shows ক্ষ, জ্ঞ or ন্ত as separate letters with a hasanta. Read the final artwork aloud, letter by letter.

3. **Give lines more space.** Vowel signs go above and below the letters. Tight line spacing makes them crash into each other.

4. **Use a heavy weight.** Thin strokes disappear on fabric. Choose a bold style for anything that must be read from a distance.

5. **Keep it short.** Three to six words is enough for a chest print. A long poem belongs on the back, or on a poster.

6. **Break lines by meaning.** Do not cut a phrase in the middle of a thought just to make the lines equal.

7. **Do not stretch the letters.** Making a font wider or taller by force damages its shape. Choose another font instead.

8. **Check the font licence.** Some free Bangla fonts are for personal use only. If you plan to sell the shirts, read the licence.

9. **Send outlines or an image.** If you send an editable file and we do not have your font, the text can change. Convert the text to outlines, or send a large PNG.

## A good test

Print the design on ordinary paper at its real size and stick it on a wall. Walk back three metres. If you can read it without effort, it is ready. If not, make it bolder or shorter.

You can try Bangla text in the [Design Studio](/design-studio). Look closely at the conjuncts in the preview. If something looks wrong, prepare the text elsewhere and upload it as a PNG.`,
    faqs: [
      ["Can you print Bangla text?", "Yes. The safest way is to send the design as a high-resolution PNG or with the text converted to outlines, so the letters cannot change."],
      ["Why do my Bangla letters look broken?", "The software or font probably does not support joined letters properly. Try another Unicode font or export the text as an image from an app that shows it correctly."],
      ["Can I mix Bangla and English?", "Yes. Make one language the main one and keep the other smaller. Match the thickness of the letters so they look like one design."],
    ],
  },
  {
    slug: "urgent-custom-tshirt-order-dhaka",
    title: "Need a Custom T-Shirt Fast? How Hurry-Up Orders Work",
    description: "What to do when you need a custom T-shirt or gift urgently in Bangladesh, what makes a rush order possible and what usually causes delays.",
    excerpt: "Sometimes we can finish in as little as 24 hours. It depends on five things, and you control four of them.",
    category: "Order Tips",
    cover: `${PHOTO}hoodie_streetwear.webp`,
    shop: "t-shirts",
    links: [["Contact us", "/contact"], ["Birthday gifts", "/birthday-gift-bangladesh"]],
    contentMarkdown: `${FACTS.delivery} That suits most orders. For special cases, we also try to do hurry-up orders. This page explains how to give yours the best chance.

## Message us before you order

A rush order is a promise about a date, so a person has to check it. Send one WhatsApp message with everything in it:

1. Product, colour and size
2. Quantity
3. The finished artwork
4. Your full address
5. The date **and time** you need it

We will tell you honestly whether it is possible, and whether there is an extra charge, before you pay.

## What makes a rush order possible

- **The garment is in stock** in your size and colour
- **The artwork is final.** This is the biggest one. Changing the design three times uses the time we needed for printing.
- **The quantity is small.** Five shirts can sometimes be done quickly. For bulk orders, a rush usually means about 3 days.
- **The address is easy to reach.** Dhaka is faster than a remote upazila.
- **The day is normal.** The week before Eid is not.

## Simple ways to save hours

- Choose black or white. These are the easiest colours to have ready.
- Use one print position instead of three.
- Pay the advance as soon as we confirm.
- Keep your phone on, so the courier can reach you.

## If there is not enough time

Give a printed picture of the design in a card on the day, and let the shirt arrive later. Most people enjoy the wait. You can also choose a ready design from the [shop](/products?category=t-shirts), which removes the artwork step completely.`,
    faqs: [
      ["Can you deliver in 24 hours?", "Sometimes. We accept 24-hour orders only in special cases, after checking stock, artwork and your address. Message us first and we will confirm before you pay."],
      ["Does a hurry-up order cost more?", "It can. The extra charge depends on the quantity and delivery method. We tell you the full amount before you confirm."],
      ["How long is a normal order?", FACTS.delivery],
    ],
  },
  {
    slug: "custom-tshirt-cost-bangladesh",
    title: "How Much Does a Custom T-Shirt Cost in Bangladesh?",
    description: "Current starting prices for custom T-shirts, long sleeves, hoodies, mugs and caps at Trynext, what changes the price and how to spend less.",
    excerpt: "Starting prices, what makes a shirt cost more, and four honest ways to spend less.",
    category: "Order Tips",
    cover: `${PHOTO}tshirt_abstract.webp`,
    shop: "t-shirts",
    links: [["Current offers", "/sale"], BULK],
    contentMarkdown: `Here are the starting prices in the Trynext shop at the time of writing. The product page always shows the current price, so check it before you order.

- **T-shirts:** from ৳499
- **Long sleeves:** from ৳825
- **Hoodies:** from ৳1,299
- **Caps:** from ৳499
- **Mugs:** from ৳399

Delivery is a flat ৳100 anywhere in Bangladesh, and free when your order reaches ৳1,500.

## What changes the price

1. **The garment.** Heavier fabric and longer sleeves use more material.
2. **The number of print areas.** Front only costs less than front and back.
3. **Personal names.** Printing a different name on each piece takes extra time.
4. **Quantity.** You get 15% off from 20 pieces, and up to 25% can be agreed from 100.
5. **Speed.** A hurry-up order can have an extra charge.

The number of colours in your design is usually not important, because we print clothing with DTF.

## Four ways to spend less

- **Combine orders.** Three friends ordering together can reach free delivery.
- **Use one print area.** A strong front design does not need a back.
- **Check the [sale page](/sale)** before you start designing.
- **Plan early.** Normal delivery costs less than a rush.

## Compare fairly

When you compare two shops, ask both of them the same questions. Is printing included? Is delivery included? What is the fabric? What happens if the print is faulty? A cheaper number at the top of a post is not always a cheaper shirt at your door.

## Paying

You pay a 25% advance to confirm the order, and the rest when it is delivered. See [how the advance works](/blog/how-25-percent-advance-cod-works).`,
    faqs: [
      ["What is the cheapest custom T-shirt?", "T-shirts in the shop start from ৳499. The current price is always shown on the product page."],
      ["Is delivery free?", "Delivery is free for orders of ৳1,500 or more. Below that, it is a flat ৳100 anywhere in Bangladesh."],
      ["Do you give a discount for bulk orders?", "Yes. You get 15% off from 20 pieces, and up to 25% can be agreed from 100. We confirm the final price before you pay."],
    ],
  },
  {
    slug: "how-25-percent-advance-cod-works",
    title: "Cash on Delivery With 25% Advance: How It Works",
    description: "Why Trynext asks for a 25% advance on custom orders, how to pay it with bKash or Nagad, and how to pay the rest on delivery safely.",
    excerpt: "You pay a quarter now and the rest at your door. Here is an example, the reason, and how to stay safe.",
    category: "Order Tips",
    cover: `${PHOTO}mug_dream.webp`,
    shop: "t-shirts",
    links: [["Return policy", "/return-policy"]],
    contentMarkdown: `A custom T-shirt with your name on it cannot be sold to anyone else. That is why custom shops ask for an advance. Ours is 25%, and the remaining 75% is collected when the parcel arrives.

## An example

You order two T-shirts at ৳550 each.

- Products: ৳1,100
- Delivery: ৳100
- Total: ৳1,200
- **Advance now (25%): ৳300**
- **On delivery: ৳900**

Your checkout page calculates the exact figures for you. You can also pay the full amount in advance if you prefer.

## Step by step

1. Add the product to your cart and open checkout.
2. Choose bKash, Nagad or another method shown there.
3. Send the advance to the number shown **on the checkout page**.
4. Enter the transaction ID exactly as it appears in your message.
5. Keep the message until your order arrives.

## Stay safe

- Use only the payment number shown on our checkout page.
- Never share your PIN or OTP. We will never ask for either.
- If somebody contacts you with a different number, stop and message us through the [contact page](/contact).

## When the parcel arrives

Check the outside of the packet, pay the rest to the courier, then open it and check the items the same day. ${FACTS.returnWindow}

## Corporate orders

Company orders work a little differently. New corporate clients pay a 30% advance, and the balance is due on delivery, with a tax invoice.

If the payment went through but your order still looks unpaid, do not pay twice. Send us the transaction ID and we will check it.`,
    faqs: [
      ["Why do I have to pay an advance?", "Custom items are printed only for you and cannot be sold to someone else. A 25% advance confirms the order before we print it."],
      ["Can I pay the full amount in advance?", "Yes. Full payment is available at checkout. Then there is nothing to pay on delivery."],
      ["Do I get the advance back if the product is faulty?", "If you receive a faulty or wrong item, tell us within 3–4 days with photos. We will arrange a replacement or refund under our return policy."],
    ],
  },
  {
    slug: "jersey-cricket-football-team-tshirts-names-numbers",
    title: "Team T-Shirts With Names and Numbers for Cricket and Football",
    description: "Order matching team T-shirts for a local cricket or football tournament in Bangladesh, with advice on names, numbers, fabric and sponsors.",
    excerpt: "For para tournaments, office leagues and university matches: how to get a kit that looks like a kit.",
    category: "Groups and Teams",
    cover: `${PHOTO}hoodie_gaming.webp`,
    shop: "t-shirts",
    links: [BULK],
    contentMarkdown: `A matching kit makes a small tournament feel serious. You do not need a big budget for it. You need contrast, a clear number and a list without mistakes.

## Choose the fabric for running

For sport, a cotton-polyester blend is usually the better choice, because it dries faster. 100% cotton is comfortable, but becomes heavy with sweat. If the shirt will be worn mostly as fan wear, cotton is fine.

## Numbers first

- Back number: about 20 to 25 cm high
- Player name: above the number, in capital letters, up to about 10 letters
- Front: team name or badge, with a smaller number if you like

Pick a number colour that is very different from the shirt. White on red works. Yellow on white does not.

## Give the two teams different colours

It sounds obvious, but in many local matches both teams arrive in blue. Ask the organiser which colours are taken before you order.

## The player list

Make a table with four columns: number, print name, size and captain. Check that no number is used twice. Read the whole list aloud once.

## Goalkeeper and extras

Order the goalkeeper’s shirt in another colour. Add two spare shirts without names in L and XL for late players.

## Sponsors

A local shop or company will often pay for part of the kit if you print its logo. Ask for a proper logo file early, and agree on the position in advance.

## Respect club badges

Badges and names of professional clubs and national teams are usually protected. Design your own badge instead. It costs nothing and it is yours.

Plan the quantity with our [bulk order planner](/bulk-orders). ${FACTS.corporateTime}`,
    faqs: [
      ["Can each player have a different name and number?", "Yes. Send one table with number, print name and size for each player. We print exactly what is in the table."],
      ["Can you copy a famous club jersey?", "We do not recommend it, because club badges and designs are usually protected. We can help you make an original team design."],
      ["Which fabric is best for playing?", "A cotton-polyester blend dries faster than pure cotton, so most teams prefer it for matches."],
    ],
  },
  {
    slug: "family-picnic-tour-tshirts",
    title: "Family and Tour T-Shirts: Ideas for Cox’s Bazar, Sajek and Sylhet",
    description: "Matching T-shirt ideas for a family picnic or group tour in Bangladesh, with designs that suit all ages and an easy ordering plan.",
    excerpt: "Matching shirts make the photos better and make lost cousins easier to find.",
    category: "Groups and Teams",
    cover: `${PHOTO}longsleeve_grid.webp`,
    shop: "t-shirts",
    links: [BULK, ["Custom gift Bangladesh", "/custom-gift-bangladesh"]],
    contentMarkdown: `Twenty people, four generations and one beach. A matching T-shirt turns that into a photograph people will frame. It also helps you find a missing child in a crowd.

## Ideas that suit all ages

- **Family name and year:** “Rahman Family, Cox’s Bazar 2027”
- **Family tree:** the grandparents’ names at the root, everybody else as leaves
- **Roles on the back:** Boss, Treasurer, Photographer, Always Late
- **The route:** Dhaka to Sreemangal as a simple line with stops
- **One shared line drawing:** hills for Sajek, a wave for Cox’s Bazar, two leaves and a bud for Sylhet

## Keep the design kind

A joke that is funny to cousins may not be funny to an uncle. If the shirt shows a role or nickname, ask first.

## Colours for the place

- **Beach:** white, sky blue or coral. Dark colours become hot in the sun.
- **Hills in winter:** a [long sleeve](/custom-long-sleeve-bangladesh) in bottle green or maroon.
- **Tea garden:** avoid green, or you will disappear in the photos.

## Sizes for mixed ages

Grandparents usually prefer a loose fit. Teenagers have strong opinions. Ask each household to send its own list, and check the [size guide](/size-guide) with one shirt from each person. For small children, ask us about available sizes before you promise them a shirt.

## A plan that works

1. Three weeks before: choose the design.
2. Two weeks before: collect sizes and place the order.
3. One week before: open the parcel and check it.
4. The night before: put each family’s shirts in a labelled bag.

Send us the numbers with the [bulk order planner](/bulk-orders). If your trip is closer than that, ask about a [hurry-up order](/blog/urgent-custom-tshirt-order-dhaka).`,
    faqs: [
      ["Can we order only six shirts for one family?", "Yes. There is no minimum order, so six shirts, or even one, is fine."],
      ["Can the same design be printed on different colours?", "Yes. Tell us which colour each person wants. We may suggest a light and a dark version of the artwork so it stays readable."],
      ["Can you deliver to our hotel?", "It is safer to receive the parcel at home before you travel. Hotel delivery depends on timing and on the hotel accepting the parcel."],
    ],
  },
  {
    slug: "couple-tshirt-hoodie-ideas",
    title: "Couple T-Shirt and Hoodie Ideas That Are Not Cheesy",
    description: "Subtle matching T-shirt and hoodie ideas for couples in Bangladesh, for anniversaries, weddings, Valentine’s Day and everyday wear.",
    excerpt: "You can match without wearing half a heart each. Ten quieter ideas for couples.",
    category: "Gift Ideas",
    cover: `${PHOTO}hoodie_love.webp`,
    shop: "hoodies",
    links: [["Custom hoodie Bangladesh", "/custom-hoodie-bangladesh"], ["Mug ideas for couples", "/blog/custom-mug-gift-ideas-for-couples"]],
    contentMarkdown: `The best couple shirts look good separately as well as together. If each person would wear theirs alone, the design is right.

## Ten quiet ideas

1. **Coordinates** of the place you met, in small type on the chest.
2. **The date in Roman numerals** on the sleeve or chest.
3. **Two halves of one line** from a song you both like. Keep it short.
4. **Same design, opposite colours:** black on cream, cream on black.
5. **Your tea orders:** “Less sugar” and “Extra sugar”.
6. **One continuous line drawing** that runs from one shirt to the other when you stand together.
7. **Initials** in a small badge, like a school crest.
8. **Two chairs, two cups or two bicycles** as simple icons.
9. **A shared joke in Bangla** that nobody else will understand.
10. **The sky on your date:** a small drawing of the moon that night.

## T-shirt or hoodie?

T-shirts suit most of the year. For December to February, matching [hoodies](/custom-hoodie-bangladesh) in 320 or 340 GSM fleece make a more generous gift. Couples do not have to choose the same garment. One hoodie and one T-shirt with the same print also match.

## As a surprise

To find the size secretly, borrow a shirt that your partner wears often, measure it from armpit to armpit and compare it with the [size guide](/size-guide). Do not guess from memory.

## For a wedding

Matching shirts for the holud morning or the first trip together are a practical gift. Order both names early and check the spelling with somebody in the family.

## Before you order

Look at both designs side by side in the [Design Studio](/design-studio). ${FACTS.delivery} For a fixed date such as an anniversary, order at least ten days before.`,
    faqs: [
      ["Can the two pieces be different sizes and colours?", "Yes. Add each piece to your cart separately with its own size and colour, and use the matching artwork on both."],
      ["Can I order one T-shirt and one hoodie?", "Yes. Any combination is possible, since there is no minimum order."],
      ["Can you add a gift message?", "Ask us on WhatsApp when you place the order. We will tell you which packaging options are available for your items."],
    ],
  },
  {
    slug: "pohela-boishakh-custom-tshirt-ideas",
    title: "Pohela Boishakh T-Shirt Ideas for Families, Offices and Clubs",
    description: "Design ideas for Pohela Boishakh custom T-shirts, with folk motifs, Bangla lettering, colour choices and when to place a group order.",
    excerpt: "Red and white is a good start. These ideas help you go further than a clip-art drum.",
    category: "Festivals",
    cover: `${PHOTO}tshirt_floral.webp`,
    shop: "t-shirts",
    links: [["Bangla typography rules", "/blog/bangla-typography-tshirt-design"], BULK],
    contentMarkdown: `Pohela Boishakh falls on 14 April, in hot weather and usually outdoors. The shirt should be light, comfortable and colourful without being noisy.

## Motifs with a story

- **Alpana:** a circular pattern on the back, or a border around the lower edge
- **Nakshi kantha:** running-stitch lines that form birds, fish or leaves
- **Terracotta:** figures inspired by old temple plaques, in one brick-red colour
- **Rickshaw art:** bright flowers and lettering. Use it large, with plenty of space around it.
- **Folk masks and animals:** an owl, a tiger or a horse as one strong shape

Draw your own version, or work with an artist. Do not copy a picture from the internet without permission.

## Lettering

শুভ নববর্ষ is always correct. A line from a folk song, or the Bangla year in Bangla digits, is more personal. Read our [Bangla typography rules](/blog/bangla-typography-tshirt-design) so that the joined letters print properly.

## Colours

- White shirt with a red and black print is classic.
- Off-white with terracotta is softer and elegant.
- Red shirt with a white print is strong in group photos.
- Yellow and orange suit children and clubs.

## Fabric

Choose 100% cotton. You will be in the sun for hours.

## For offices and clubs

Use one design for everybody and place the company or club name small on the sleeve or below the back neck. A festival shirt with a huge logo feels like a uniform, and people take it off.

## When to order

Aim to finish the design by the middle of March and place group orders before the end of March. ${FACTS.corporateTime} The last week before the festival is busy for every printer and courier in the country.`,
    faqs: [
      ["When should I order Boishakh T-shirts?", "For a group, place the order before the end of March. For one or two pieces, allow at least ten days before 14 April."],
      ["Can we have matching designs for adults and children?", "Yes, if the children’s sizes are available in the garment you choose. Ask us on WhatsApp before you collect the size list."],
      ["Can you print red on a white cotton T-shirt?", "Yes. DTF prints strong solid colours on cotton. Wash the shirt in cold water to look after both the fabric and the print."],
    ],
  },
  {
    slug: "ekushey-february-tshirt-design-respect",
    title: "Designing T-Shirts for 21 February, 26 March and 16 December",
    description: "How to design respectful T-shirts for International Mother Language Day, Independence Day and Victory Day in Bangladesh, and when to order.",
    excerpt: "National days need a quieter kind of design. Some guidance for schools, clubs and companies.",
    category: "Festivals",
    cover: `${PHOTO}tshirt_motivational.webp`,
    shop: "t-shirts",
    links: [["Bangla typography rules", "/blog/bangla-typography-tshirt-design"], BULK],
    contentMarkdown: `These three days carry different feelings. A design that suits one may be wrong for another.

## 21 February: remembrance

Shaheed Dibosh is a day of mourning as well as International Mother Language Day. Keep the shirt quiet.

- Black, white and a small amount of red
- One Bangla letter, drawn large and well
- The form of the Shaheed Minar in simple lines
- No jokes, no sale messages and no large company logo

## 26 March: independence

Independence Day allows more colour. Green and red are natural choices.

- Fields, rivers and a rising sun in flat shapes
- A date, ২৬ মার্চ, in strong Bangla lettering
- For schools, students’ own drawings combined into one print

## 16 December: victory

Victory Day is a celebration. Designs can be bold and energetic, and the weather suits [long sleeves](/custom-long-sleeve-bangladesh).

- Large ১৬ across the back
- Birds, flags of colour and upward movement
- A sentence written by the freedom fighters in your own family, with their permission

## Using the national flag

The flag has official rules about its colours, proportions and use. Avoid printing the full flag where it will be sat on, folded underfoot or cut by a seam. Shapes and colours inspired by the flag are a safer choice.

## Check the facts and the spelling

A wrong date or a misspelled word on a national day is painful and permanent. Ask a teacher or an elder to read the design before you send it.

## Ordering

Group orders usually need 5–7 days, plus time to agree on the design. Two to three weeks before the date is comfortable. For 21 February, that means finishing the artwork by the end of January.

Schools and clubs can send quantities through the [bulk order planner](/bulk-orders).`,
    faqs: [
      ["Can we put our company logo on a 21 February T-shirt?", "Keep it very small, for example on the sleeve or below the back neck, or leave it out. The day should be the subject of the shirt."],
      ["Can students’ drawings be printed?", "Yes. Scan them or photograph them in daylight at high resolution, and ask the students and their parents for permission."],
      ["When should a school place its order?", "Two to three weeks before the event is comfortable. Tell us the date and we will confirm a schedule before you pay."],
    ],
  },
  {
    slug: "new-business-branded-tshirts-caps",
    title: "Branded T-Shirts and Caps for a New Business: Start Small",
    description: "A low-risk plan for small businesses and Facebook shops in Bangladesh to order branded T-shirts, caps and mugs without a large first order.",
    excerpt: "You do not need 100 pieces to look professional. Five good ones are enough to begin.",
    category: "Corporate",
    cover: `${PHOTO}cap_travel.webp`,
    shop: "caps",
    links: [["Custom cap Bangladesh", "/custom-cap-bangladesh"], BULK],
    contentMarkdown: `New businesses often order too much, too early. Then the phone number changes and there are ninety shirts in a cupboard. With no minimum order, you can grow step by step.

## Step 1: five pieces

Order T-shirts or caps for the people your customers meet: the person at the counter, the delivery rider, you. Wear them for a month. You will soon see whether the logo is too large or the colour shows every stain.

## Step 2: fix the design

Write down what you learned. Then fix three things and do not change them for a year:

- Garment colour
- Logo version and size
- Print position

This is the beginning of a brand, and it costs nothing.

## Step 3: order for the team

Now order for everybody, with a few spares. Ask for the same specification, so the new pieces match the first ones.

## What to print

**Yes:** your name, logo and one short line that says what you do. “Homemade pitha, Mirpur” is more useful than “Quality is our priority”.

**Be careful with:** phone numbers and addresses, because they change. A Facebook page name or a QR code is easier to keep.

## Caps are underrated

A [cap](/custom-cap-bangladesh) fits nearly everybody, needs no size list and is visible in every photo. For delivery and stall teams, it is often the better first purchase.

## Gifts for your first customers

A [mug](/custom-mugs-bangladesh) with your logo stays on a desk for years. Give it to the ten customers who helped you most. Write their name on it, not only yours.

## Selling your own designs

If you want to sell T-shirts with your own artwork, order a single sample first. Photograph it properly in daylight, collect orders, and print what you have sold. Use only artwork that you own or have permission to use.`,
    faqs: [
      ["Can I order only five branded T-shirts?", "Yes. There is no minimum order. You can start with one sample and order more when you are happy with it."],
      ["Will a later order match my first one?", "Keep the same artwork file, garment and print size, and mention your earlier order number. Fabric shades can differ slightly between batches."],
      ["Do you give an invoice for a small business?", "Yes. Tell us before we prepare the order, and send the business name and address that should be on the invoice."],
    ],
  },
  {
    slug: "behind-the-scenes-trynext-lifestyle",
    title: "From Your Idea to Your Door: How Trynext Makes a Custom T-Shirt",
    description: "Follow a custom T-shirt order through Trynext Lifestyle: design, artwork check, DTF printing, quality check, packing and delivery.",
    excerpt: "What happens after you press order, and where you can help us get it right.",
    category: "Order Tips",
    cover: `${PHOTO}hoodie_explore.webp`,
    shop: "t-shirts",
    links: [["About Trynext", "/about"], ["Track your order", "/track"]],
    contentMarkdown: `“You imagine, we craft” is a short sentence. Here is what the second half involves.

## 1. You design

You can place text and pictures on a product in the [Design Studio](/design-studio), or send us an idea on WhatsApp. A rough sketch is fine. You choose the garment, colour and size.

## 2. You confirm

You check the order, pay a 25% advance and send the transaction ID. The rest is paid on delivery. This is the best time to read every name and date once more.

## 3. We check the artwork

We look for the usual problems: small pictures, a white box around a logo, text that is too thin, or a design that is too close to a seam. If something looks wrong, we contact you before printing, so please keep your phone on.

## 4. We print

Clothing is printed with DTF. The design is printed on film in full colour and then heat-pressed onto the garment. Read [how DTF works](/blog/dtf-printing-explained-bangladesh) if you like the details.

## 5. We check again

We compare the finished piece with your order: product, size, colour, position and spelling.

## 6. We pack and send

Your parcel goes to the courier and you can follow it on the [tracking page](/track). ${FACTS.delivery} In special cases, we also try to do hurry-up orders.

## 7. You check

Open the parcel soon after it arrives. ${FACTS.returnWindow}

## Why we print to order

We make what people ask for, instead of filling a warehouse with designs nobody chose. One piece for a birthday gets the same steps as a few hundred for a reunion.

If you have a question at any point, message us. We try to be online 24 hours a day.`,
    faqs: [
      ["Will I see the design before you print it?", "You can preview it in the Design Studio before you order. If we find a problem in the artwork, we contact you before printing."],
      ["Can I change my order after I place it?", "Message us immediately with your order number. We can usually change it if printing has not started."],
      ["Do you make single pieces?", "Yes. One piece is a normal order for us, and there is no minimum quantity."],
    ],
  },
  {
    slug: "reunion-tshirt-bangla-guide",
    title: "রিইউনিয়ন টি-শার্ট বানানোর সম্পূর্ণ গাইড",
    description: "স্কুল, কলেজ বা বিশ্ববিদ্যালয়ের রিইউনিয়নের জন্য কাস্টম টি-শার্ট ও লং স্লিভ: ডিজাইন, সাইজ, বাজেট, সময় ও অর্ডার করার নিয়ম।",
    excerpt: "ব্যাচের সবার জন্য একসাথে টি-শার্ট বানাতে চান? কোন কাজ কখন করবেন, সহজ ভাষায় দেখে নিন।",
    category: "বাংলা গাইড",
    cover: `${PHOTO}longsleeve_retro.webp`,
    shop: "t-shirts",
    links: [["Reunion T-shirts", "/reunion-tshirt-bangladesh"], BULK],
    contentMarkdown: `রিইউনিয়নের টি-শার্ট শুধু একদিনের পোশাক নয়, এটা স্মৃতি। একটু আগে থেকে পরিকল্পনা করলে পুরো কাজটা সহজ হয়ে যায়।

## কখন কী করবেন

1. **চার সপ্তাহ আগে:** টি-শার্ট, লং স্লিভ নাকি হুডি, আর কোন রং হবে, ঠিক করুন।
2. **তিন সপ্তাহ আগে:** এক-দুইটা ডিজাইন গ্রুপে দিয়ে ভোট নিন।
3. **দুই সপ্তাহ আগে:** সবার সাইজ ও টাকা নিয়ে অর্ডার দিন।
4. **এক সপ্তাহ আগে:** পার্সেল খুলে সংখ্যা, সাইজ ও প্রিন্ট মিলিয়ে নিন।

বেশি সংখ্যার অর্ডারে সাধারণত ৫–৭ দিন লাগে। খুব জরুরি হলে অতিরিক্ত চার্জে প্রায় ৩ দিনেও করার চেষ্টা করি।

## কোন কাপড় ভালো

গরমের জন্য ১০০% কটন আরামদায়ক। কটন-পলিয়েস্টার মিশ্র কাপড়ও আছে, যা তাড়াতাড়ি শুকায়। শীতের অনুষ্ঠানে [লং স্লিভ](/custom-long-sleeve-bangladesh) বা ৩২০ ও ৩৪০ জিএসএম [হুডি](/custom-hoodie-bangladesh) ভালো পছন্দ।

## ডিজাইনের সহজ নিয়ম

- প্রতিষ্ঠানের নাম, ব্যাচের সাল আর একটি পরিচিত চিহ্ন, এই তিনটিই যথেষ্ট।
- বড় ডিজাইন পেছনে, ছোট লোগো বুকের বাঁ পাশে দিন।
- প্রতিষ্ঠানের অফিসিয়াল লোগো ব্যবহারের আগে অনুমতি নিন।
- সবার নাম দিলে বানান দুইবার মিলিয়ে নিন।

## সাইজ নেওয়ার উপায়

যে টি-শার্টটি ভালো ফিট হয়, সেটি বিছানায় রেখে এক বগল থেকে আরেক বগল পর্যন্ত মাপুন। তারপর আমাদের [সাইজ গাইড](/size-guide) দেখে মিলিয়ে নিন। M, L ও XL সাইজে কয়েকটি বাড়তি নিয়ে রাখুন।

## দাম ও পেমেন্ট

দাম নির্ভর করে সংখ্যা, কাপড় ও প্রিন্টের জায়গার ওপর। আমাদের [বাল্ক অর্ডার প্ল্যানারে](/bulk-orders) সংখ্যা লিখে হোয়াটসঅ্যাপে পাঠিয়ে দিন, আমরা দাম জানিয়ে দেব।`,
    faqs: [
      ["কমপক্ষে কতগুলো অর্ডার করতে হবে?", "কোনো ন্যূনতম সংখ্যা নেই। ১টি টি-শার্টও অর্ডার করতে পারবেন, আবার কয়েকশও পারবেন।"],
      ["প্রতিটি টি-শার্টে আলাদা নাম দেওয়া যাবে?", "হ্যাঁ। প্রত্যেকের নাম ও সাইজের একটি তালিকা পাঠান। তালিকায় যেভাবে লেখা থাকবে, ঠিক সেভাবেই প্রিন্ট হবে।"],
      ["ঢাকার বাইরে ডেলিভারি হয়?", "হ্যাঁ, বাংলাদেশের ৬৪ জেলাতেই ডেলিভারি দিই। সাধারণত ৩–৫ দিন সময় লাগে।"],
    ],
  },
  {
    slug: "custom-tshirt-order-bangla-guide",
    title: "অনলাইনে কাস্টম টি-শার্ট অর্ডার করার সহজ নিয়ম",
    description: "ঘরে বসে নিজের ডিজাইনে টি-শার্ট অর্ডার: ছবি বাছাই, সাইজ, ২৫% অগ্রিম, ডেলিভারি ও রিটার্ন নিয়ে সহজ বাংলা গাইড।",
    excerpt: "নিজের ছবি বা লেখা দিয়ে টি-শার্ট বানানো এখন খুব সহজ। পাঁচ ধাপে পুরো নিয়মটি দেখুন।",
    category: "বাংলা গাইড",
    cover: `${PHOTO}tshirt_gaming.webp`,
    shop: "t-shirts",
    links: [["Custom T-shirt Bangladesh", "/custom-tshirt-bangladesh"]],
    contentMarkdown: `নিজের পছন্দের ছবি, নাম বা ডিজাইন দিয়ে টি-শার্ট বানাতে দোকানে যাওয়ার দরকার নেই। মোবাইল থেকেই অর্ডার করতে পারবেন।

## ধাপ ১: ডিজাইন করুন

[ডিজাইন স্টুডিও](/design-studio) খুলে ছবি আপলোড করুন বা লেখা যোগ করুন। ছবির আসল ফাইলটি ব্যবহার করুন। মেসেঞ্জার বা হোয়াটসঅ্যাপে পাঠানো ছবির মান কমে যায়। ডিজাইন করতে সমস্যা হলে হোয়াটসঅ্যাপে আপনার আইডিয়া পাঠান।

## ধাপ ২: সাইজ ও রং বাছুন

[সাইজ গাইড](/size-guide) দেখে সাইজ নিন। দুই সাইজের মাঝামাঝি হলে বড়টি নেওয়াই ভালো। গাঢ় রঙের টি-শার্টে উজ্জ্বল ডিজাইন সুন্দর দেখায়।

## ধাপ ৩: অর্ডার কনফার্ম করুন

মোট দামের ২৫% অগ্রিম দিলেই অর্ডার কনফার্ম হয়। বাকি টাকা পণ্য হাতে পেয়ে দেবেন। পেমেন্ট করুন শুধু চেকআউট পেজে দেখানো নম্বরে। পিন বা ওটিপি কাউকে দেবেন না, আমরা কখনো এগুলো চাই না।

## ধাপ ৪: ডেলিভারি

সারা দেশে সাধারণত ৩–৫ দিনে ডেলিভারি হয়। ডেলিভারি চার্জ ১০০ টাকা, আর ১,৫০০ টাকা বা তার বেশি অর্ডারে ফ্রি। বিশেষ প্রয়োজনে জরুরি অর্ডারও নেওয়ার চেষ্টা করি। আগে হোয়াটসঅ্যাপে জেনে নিন।

## ধাপ ৫: পণ্য দেখে নিন

পার্সেল পাওয়ার পর সেদিনই খুলে দেখুন। কোনো সমস্যা থাকলে ৩–৪ দিনের মধ্যে ছবিসহ জানান, যাতে পণ্যটি ৭ দিনের মধ্যে আমাদের হাতে ফেরত আসে।

## প্রিন্ট ভালো রাখার উপায়

- উল্টো করে ঠান্ডা পানিতে ধোবেন
- ব্লিচ ব্যবহার করবেন না
- ছায়ায় শুকাবেন
- প্রিন্টের ওপর সরাসরি ইস্ত্রি করবেন না

তৈরি ডিজাইন থেকে বাছতে চাইলে [টি-শার্ট কালেকশন](/products?category=t-shirts) দেখুন।`,
    faqs: [
      ["একটি টি-শার্ট অর্ডার করা যাবে?", "হ্যাঁ, কোনো ন্যূনতম সংখ্যা নেই। একটি টি-শার্টও আমরা যত্ন নিয়ে বানাই।"],
      ["কাস্টম টি-শার্টের দাম কত?", "আমাদের শপে টি-শার্টের দাম শুরু ৪৯৯ টাকা থেকে। বর্তমান দাম প্রতিটি পণ্যের পেজে দেখা যায়।"],
      ["ক্যাশ অন ডেলিভারি আছে?", "আছে। ২৫% অগ্রিম দিয়ে অর্ডার কনফার্ম করতে হয়, বাকি টাকা ডেলিভারির সময় দেবেন।"],
    ],
  },
].map((draft) => makeGuide(draft as GuideDraft));
