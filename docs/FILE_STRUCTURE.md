# AmrShop file structure

One rule above all: opening any folder shows exactly that thing, nothing else.
Customer code and admin code never mix. Shared code is only for things both
sides truly need, like order status names and types.

```text
amrshop/
  README.md                  Project overview, start here
  docs/
    FILE_STRUCTURE.md        This map
    PLAN.md                  Living shop plan (same content as the plan PDF)
    DECISIONS.md             Choices made and why

  src/
    app/
      (shop)/                Customer shop pages
        page.tsx             Home
        products/            Product list and product page
        cart/                Cart
        checkout/            Checkout and payment
      (account)/             Logged-in customer pages
        designs/             Saved designs
        orders/              My orders
        tracking/            Order tracking (customer only, no admin code)
      admin/                 Admin pages only
        dashboard/           Overview numbers
        products/            Add and edit products, stock, prices
        orders/              Incoming orders
        production/          Printing and preparing products
        print-files/         SVG and print-ready downloads
        courier/             Courier handover and tracking updates
        fonts/               Font library management
        templates/           Ready design templates
      api/                   Server endpoints

    features/
      products/
        pen/                 Everything about the pen
          product.config.ts  Name, price, sizes, colors
          print-area.ts      Where the design can print
          model-3d/          3D model and mockup setup
          images/            Product photos
          README.md          Notes for this product
        mug/                 Same clear layout
        bottle/              Same clear layout
        plate/               Same clear layout
      design-editor/
        canvas/              The design canvas
        tools/               Move, resize, rotate, layers
        text/                Text editing
        fonts/               Font library: stylish, luxury, serif,
                             sans-serif, script, handwritten, display,
                             vintage, corporate, Bangla and more
        uploads/             Customer image and logo uploads
        colors/              Color picker and palettes
      mockup-3d/             360 degree product preview
      preview-download/      PNG and JPEG preview export
      cart/
      checkout/
      payments/              bKash, Nagad, cash on delivery
      order-tracking/        Customer tracking logic only
      admin-orders/          Admin order handling only
      print-export/          SVG, print PDF, transparent PNG for admin

    components/
      ui/                    Buttons, inputs, cards used everywhere
      shop/                  Customer shop components
      account/               Customer account components
      admin/                 Admin components only

    lib/
      supabase/              Database and auth connection
      auth/                  Login and account helpers
      storage/               Design and image file storage
      shared/                Order statuses and types both sides need
      utils/                 Small shared helpers

    server/
      orders/                Order creation and status changes
      designs/               Saving customer designs
      notifications/         Order and delivery updates
      courier/               Courier integration

    styles/
      theme.css              Desktop styles, colors, design tokens
      fonts.css              Website fonts
      responsive/
        tablet.css           Tablet responsive styles only
        mobile.css           Mobile responsive styles only

  public/
    products/pen/            Public product images per product
    products/mug/
    products/bottle/
    products/plate/
    templates/               Ready design template previews

  database/
    migrations/              Database structure changes
    seeds/                   Starter products and fonts

  tests/                     Checks that editor, export and orders work
```

## Separation rules

1. `src/app/(account)/tracking` and `src/features/order-tracking` are customer
   only. No admin component, page or logic is imported there.
2. `src/app/admin`, `src/features/admin-orders`, `src/features/print-export`
   and `src/components/admin` are admin only.
3. Both sides may read shared order status names from `src/lib/shared`, so the
   customer and admin always see the same status wording without sharing code.
4. Each product folder is self-contained. Adding a new product means adding
   one new folder in `features/products` and one in `public/products`,
   following the pen, mug, bottle and plate pattern.
5. A change to one product, one feature or one side (customer or admin) must
   not require touching unrelated folders.
6. Everything in separate files. Desktop styles, tablet responsive,
   mobile responsive, studio, 3D viewer, background remover and each
   product model each live in their own file or folder. Mobile
   responsive code lives only in src/styles/responsive/mobile.css,
   tablet only in src/styles/responsive/tablet.css, imported in one
   clear place in src/main.tsx. Standing rule from Dev: when he names
   a file or area, work only there. Mobile responsive work touches
   only the mobile responsive file, so fixing one thing never breaks
   the others.
