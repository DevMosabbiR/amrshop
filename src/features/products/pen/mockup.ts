// AmrShop, designed and built by Dev MosabbiR

// Real photo mockup for the Metal Pen. The blank matte black pen photo
// lives in public/products/pen/mockup.webp. The design prints on the lower
// barrel below the clip, wrapping the narrow cylinder.
import type { PhotoMockup } from '../../../lib/shared/types'

export const penPhoto: PhotoMockup = {
  src: '/products/pen/mockup.webp',
  focalY: 0.52,
  zoom: 1.08,
  baseColor: '#1c1c1e',
  baseTone: 'dark',
  surface: { left: 0.458, right: 0.537 },
  print: { x: 0.462, y: 0.45, w: 0.073, h: 0.3 },
  shape: 'cylinder',
  mask: [
    { kind: 'polygon', points: [[0.47, 0.152], [0.524, 0.152], [0.524, 0.198], [0.458, 0.205], [0.458, 0.765], [0.468, 0.82], [0.49, 0.885], [0.498, 0.9], [0.508, 0.885], [0.53, 0.82], [0.537, 0.765], [0.537, 0.2]] },
    { kind: 'roundRect', x: 0.43, y: 0.21, w: 0.026, h: 0.225, r: 0.013 },
  ],
}
