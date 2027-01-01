# True 3D mockup

Built in products are real Three.js models, Blender render style:
glossy physical materials, studio environment light, soft shadow.
The whole product rotates by hand, plate included. The design
texture wraps the surface and turns with the product.

Files:
- Product3DViewer.tsx: scene, lights, orbit hand control, capture
- LazyProduct3D.tsx: lazy shell so Three.js loads only when needed
- design-texture.ts: customer design rendered to surface texture
- model-types.ts: shared model shape and materials
- render.ts: real photo mockup for cards and admin added products

Each product model lives in its own product folder as model3d.ts.
