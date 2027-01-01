# Ceramic Mug

Everything about this product lives here: `product.config.ts` for name,
placeholder price, colors and print size, `mockup.ts` for the real photo
mockup, and `print-area.ts` for where the design prints.

The mockup is a photorealistic lifestyle photo of the blank glossy white mug at
`public/products/mug/mockup.webp`. Customer designs are composited onto
the measured print area of that photo, wrapped and shaded like real print.
Coordinates are fractions of the photo: body left 0.235, right 0.738; print x 0.305, y 0.48, w 0.365, h 0.29.

Adding a new product means copying this folder pattern with its own blank
product photo, or adding it from the admin panel with uploaded photos.
