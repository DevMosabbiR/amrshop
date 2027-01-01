// AmrShop, designed and built by Dev MosabbiR

// Real photo mockup for the Steel Bottle. The blank matte navy bottle photo
// lives in public/products/bottle/mockup.webp, in the same lifestyle style
// as the reference picture: plants behind, woven mat below, design printed
// on the straight body of the bottle.
import type { PhotoMockup } from '../../../lib/shared/types'

export const bottlePhoto: PhotoMockup = {
  src: '/products/bottle/mockup.webp',
  focalY: 0.53,
  zoom: 1.02,
  baseColor: '#2b44a0',
  baseTone: 'dark',
  surface: { left: 0.327, right: 0.678 },
  print: { x: 0.365, y: 0.36, w: 0.275, h: 0.42 },
  shape: 'cylinder',
  mask: [
    { kind: 'roundRect', x: 0.388, y: 0.123, w: 0.228, h: 0.084, r: 0.012 },
    { kind: 'roundRect', x: 0.328, y: 0.2, w: 0.349, h: 0.738, r: 0.09 },
  ],
}
