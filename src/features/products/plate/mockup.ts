// AmrShop, designed and built by Dev MosabbiR

// Real photo mockup for the Ceramic Plate. The blank white plate photo
// lives in public/products/plate/mockup.webp. The design prints inside the
// flat center circle and is clipped to that circle, never on the rim.
import type { PhotoMockup } from '../../../lib/shared/types'

export const platePhoto: PhotoMockup = {
  src: '/products/plate/mockup.webp',
  focalY: 0.54,
  zoom: 1.14,
  baseColor: '#ffffff',
  baseTone: 'light',
  surface: { left: 0.27, right: 0.74 },
  print: { x: 0.27, y: 0.385, w: 0.47, h: 0.3 },
  shape: 'disc',
  mask: [
    { kind: 'ellipse', cx: 0.505, cy: 0.537, rx: 0.424, ry: 0.284 },
  ],
}
