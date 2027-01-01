// AmrShop, designed and built by Dev MosabbiR

// Real photo mockup for the Ceramic Mug. The blank glossy white mug photo
// lives in public/products/mug/mockup.webp. Coordinates below were measured
// on that photo: body edges, print area and silhouette for color tinting.
import type { PhotoMockup } from '../../../lib/shared/types'

export const mugPhoto: PhotoMockup = {
  src: '/products/mug/mockup.webp',
  focalY: 0.6,
  zoom: 1.22,
  baseColor: '#ffffff',
  baseTone: 'light',
  surface: { left: 0.235, right: 0.738 },
  print: { x: 0.305, y: 0.48, w: 0.365, h: 0.29 },
  shape: 'cylinder',
  mask: [
    { kind: 'roundRect', x: 0.234, y: 0.412, w: 0.506, h: 0.434, r: 0.045 },
    { kind: 'ring', cx: 0.837, cy: 0.606, rx: 0.118, ry: 0.143, irx: 0.082, iry: 0.108 },
  ],
}
