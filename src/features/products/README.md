# Products

One folder per built in product: pen, mug, bottle, plate. Each folder
holds its config, real photo mockup coordinates and notes, so a product
is understandable at a glance. The blank product photos live in
`public/products/<product>/mockup.webp`.

`registry.ts` gathers the full catalogue: built in products plus any
product the admin added from the panel with uploaded photos and a
calibrated print area box. Both kinds work the same in the shop, studio,
rotation, downloads, cart and orders.
