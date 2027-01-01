# Metal Pen

Everything about this product lives here: `product.config.ts` for name,
placeholder price, colors and print size, `mockup.ts` for the real photo
mockup, and `print-area.ts` for where the design prints.

The mockup is a photorealistic lifestyle photo of the blank matte black pen at
`public/products/pen/mockup.webp`. Customer designs are composited onto
the measured print area of that photo, wrapped and shaded like real print.
Coordinates are fractions of the photo: barrel left 0.458, right 0.537; print x 0.462, y 0.45, w 0.073, h 0.30.

Adding a new product means copying this folder pattern with its own blank
product photo, or adding it from the admin panel with uploaded photos.
