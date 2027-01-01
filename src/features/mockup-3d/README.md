# True 3D mockup

Built in products are real Three.js models, Blender render style:
glossy physical materials, studio environment light, soft shadow.
The whole product rotates by hand, plate included. The design
texture wraps the surface and turns with the product.

Files:
- Product3DViewer.tsx: scene, lights, orbit hand control, capture
- LazyProduct3D.tsx: lazy shell so Three.js loads only when needed
- CardProduct3D.tsx: shelf card stage, mounts near the viewport,
  warm placeholder, idle spin, page scroll stays free on phones
- design-texture.ts: customer design rendered to surface texture
- model-types.ts: shared model shape and materials
- render.ts: real photo mockup for admin added products and thumbnails

Each product model lives in its own product folder as model3d.ts.
