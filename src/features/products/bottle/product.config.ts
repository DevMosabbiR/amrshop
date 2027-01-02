// AmrShop, designed and built by Dev MosabbiR

// Everything about the Steel Bottle lives in this folder.
// Prices are placeholder BDT prices. Dev will set the real prices here.
import type { ProductId } from '../../../lib/shared/types'

export const bottleConfig = {
  id: 'bottle' as ProductId,
  name: 'Steel Bottle',
  tagline: 'Carry your design everywhere',
  description: 'A sturdy steel bottle that keeps drinks cold and shows your design all day, at the gym, office or on the road.',
  price: 850,
  // The photo product is matte royal blue. Other colors shift the hue of the
  // real photo inside the bottle silhouette, keeping its matte shading.
  colors: [
    { name: 'Royal Blue', hex: '#2749a6' },
    { name: 'Black', hex: '#1c1c1e' },
    { name: 'Teal', hex: '#14707a' },
    { name: 'Purple', hex: '#5b3a8e' },
    { name: 'Maroon', hex: '#7a2434' },
  ],
  printSize: '180 x 120 mm wrap print',
  deliveryDays: 4,
}
export type ProductConfig = typeof bottleConfig
