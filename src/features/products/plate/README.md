# Ceramic Plate

Everything about this product lives here: `product.config.ts` for name,
placeholder price, colors and print size, `mockup.ts` for the real photo
mockup, and `print-area.ts` for where the design prints.

The mockup is a photorealistic lifestyle photo of the blank white plate at
`public/products/plate/mockup.webp`. Customer designs are composited onto
the measured print area of that photo, wrapped and shaded like real print.
Coordinates are fractions of the photo: center circle print x 0.27, y 0.385, w 0.47, h 0.30, clipped to the circle.

Adding a new product means copying this folder pattern with its own blank
product photo, or adding it from the admin panel with uploaded photos.
