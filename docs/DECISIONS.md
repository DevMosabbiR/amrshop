# Decisions

- Vite, React and TypeScript for a fast single page shop that deploys
  anywhere static, with Vercel as the natural home.
- Real photo mockups only. Dev rejected drawn canvas mockups and supplied
  a reference photo of a matte navy bottle with printed text in a
  lifestyle scene. Every product is now a photorealistic blank product
  photo, and the customer design is composited onto the measured print
  area, wrapped and shaded like real print, with drag to rotate 360.
- Two ways to add a real product. One: Dev sends 4 to 6 photos to Eli,
  who cleans, calibrates and adds it in code like the current four.
  Two: admin adds it inside the website with 4 to 6 photos, name, price,
  shape type and a draggable print area box on the front photo. The
  product page, studio mockup, rotation across angle photos, downloads,
  cart and orders are then created automatically. Admin added products
  and photos are stored in browser storage as data URLs with a size
  guard until backend storage arrives with Supabase.
- localStorage for cart, designs and orders in v1, clearly labelled demo
  storage. The Supabase backend is the next step, not a hidden fake.
- Free Google Fonts only in the editor library, so every font a customer
  picks is legal to print with.
- Customer and admin code strictly separated. The only shared code is
  order status names, types and small utilities in `src/lib/shared`.
- One folder per product, each with config, print area, mockup and notes.
- True 3D mockups, Blender render style. Built in products are real
  Three.js models (lathe mug, bottle and plate, assembled pen) with
  glossy physical materials, studio environment light and soft
  shadow. The whole product rotates by hand, plate included, and the
  design texture wraps the surface. Admin added photo products keep
  the photo mockup.
- Product cards are true 3D too, same models and hand rotation as
  the hero (Dev, from the shelf screenshot). Shelf tuning: viewer
  mounts near the viewport, rendering pauses offscreen, lower pixel
  ratio and shadow size, gentle idle spin that pauses on grab,
  vertical touch swipe still scrolls the page. Card stage code
  lives in src/features/mockup-3d/CardProduct3D.tsx.
- Advanced studio: tool rail, top bar, big 3D press stage, selected
  layer inspector, bottom tool bar on phones. Background remover
  floods inward from the picture edges with a strength slider and
  feathered cutout preview. It is honest client side removal for
  plain backgrounds, not an AI model.
- File rule from Dev: everything in separate files. Desktop styles
  in src/styles/theme.css, tablet responsive only in
  src/styles/responsive/tablet.css, mobile responsive only in
  src/styles/responsive/mobile.css, imported in one clear place in
  src/main.tsx. Studio, 3D viewer, background remover and each
  product model live in their own files and folders. Standing rule:
  when Dev names a file or area, work only there, so fixing one
  thing never breaks the others. Mobile responsive work touches
  only src/styles/responsive/mobile.css.

## Premium shop landing, realism, demo text (2027-01-02)
Dev direction: product must look 100 percent real while staying 3D
rotatable; demo text removable and replaced when user types; background
remove clearly visible; landing premium like a real ecommerce shop with
no AI vibe, good font, latest stylish cards, proper CTA; admin
dashboard separate later, user side first, no Admin button in top menu.

Done: Admin removed from header and footer navigation (admin route and
code untouched, direct route only). Landing rebuilt as storefront:
announcement bar, search header with cart count, hero with price from
and trust points, trust strip, category chips, stylish product cards,
3 step ordering, template banner, order journey, FAQ, final CTA, rich
footer with bKash, Nagad and cash on delivery. Fraunces display serif
with Manrope body. Landing sections live in src/pages/home/sections.tsx.
Realism: procedural grain roughness and bump on ceramic glaze, bottle
powder coat and pen metal, anisotropy on metal, coffee and crema in
the mug, bottle cap grooves and base ring, plate rim line, soft
shadows plus contact shadow, warmer studio light, product photo focal
length, lifestyle depth backdrop. Honest limit: procedural 3D, closest
to real in browser; exact physical stock needs scanned GLB models.
Demo design: banner plus Text tool replace box; typing replaces demo
words and removes the rest of the demo; Start blank and Remove demo
design clear it; product page offers Design with the sample or Start
blank; adding text, shape or photo also clears the demo.
Background remove: clear card in Uploads before upload, upload opens
the remover with strength slider and preview, inspector shortcut kept.

## Bottle reference match and ecommerce vibe (2027-01-02)
Dev sent the royal blue bottle reference photo again: that photo is
the bar. Bottle model rebuilt to its proportions (height about 3.4
times body diameter, wide flat cap about 8 percent of height, royal
blue powder coat grain, soft sheen, seam under cap), sample design
is vertical white serif text like the photo and stays removable.
Every 3D stage now sits in a lifestyle scene: the real blank photo
blurred into plants and light wall behind, woven mat below, red
coffee mat for the bottle, daylight from the left.
Dev also said the site still felt like a landing page, not a shop.
Storefront now: full width animated photo collage hero with search,
price from, CTA and trust row, offer marquee, best selling row with
photo cards and prices, delivery and payment strip, recently
designed marquee, sticky mobile bottom bar (Shop, Design, Cart,
Track). No Admin in menu. Mobile rules only in
src/styles/responsive/mobile.css.

## Marketplace redesign, 3D only in preview (2027-01-02)
Dev chose a big marketplace style reference (Zazzle coffee mugs) and
asked for the same type of ecommerce website in white, simple
minimalist, black and white luxury. Structure follows the reference
flow with AmrShop name, copy, photos and designs only: utility bar,
logo, large search with category, account and cart, category nav,
promo hero photo grid, occasion tiles, best sellers, collection,
create banner, template row, filters and sort on the shop page,
gallery detail page with Personalise CTA, mega footer.
Only the studio preview is 3D: full 360 rotate every direction,
zoom in and out buttons plus scroll and pinch, pan, view buttons,
auto spin. Everywhere else uses light WebP product photos with lazy
loading and fixed aspect ratios. Home, shop and detail load zero
canvas and never download the 3D chunk; studio, admin and the font
library load on demand. Desktop styles only in theme.css, tablet
only in responsive/tablet.css, mobile only in
responsive/mobile.css.
