# Steel Bottle

Everything about this product lives here: `product.config.ts` for name,
placeholder price, colors and print size, `mockup.ts` for the real photo
mockup, and `print-area.ts` for where the design prints.

The mockup is a photorealistic lifestyle photo of the blank matte royal blue bottle at
`public/products/bottle/mockup.webp`. Customer designs are composited onto
the measured print area of that photo, wrapped and shaded like real print.
Coordinates are fractions of the photo: body left 0.327, right 0.678; print x 0.365, y 0.36, w 0.275, h 0.42.

Adding a new product means copying this folder pattern with its own blank
product photo, or adding it from the admin panel with uploaded photos.

The 3D model in `model3d.ts` matches Dev's reference photo: tall slim
royal blue powder coat bottle, wide flat cap, vertical white serif
sample print, red woven mat scene behind it in the viewer.
