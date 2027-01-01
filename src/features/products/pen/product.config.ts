// AmrShop, designed and built by Dev MosabbiR

// Everything about the Metal Pen lives in this folder.
// Prices are placeholder BDT prices. Dev will set the real prices here.
import type { ProductId } from '../../../lib/shared/types'

export const penConfig = {
  id: 'pen' as ProductId,
  name: 'Metal Pen',
  tagline: 'Small gift, big impression',
  description: 'A smooth metal pen printed with a name, logo or short line. Loved for corporate gifts and personal keepsakes.',
  price: 280,
  colors: [
    { name: 'White', hex: '#ffffff' },
    { name: 'Charcoal', hex: '#2b2b2e' },
    { name: 'Coral', hex: '#ff6a3d' },
    { name: 'Gold', hex: '#d9b26a' },
    { name: 'Navy', hex: '#27354d' },
  ],
  printSize: '60 x 8 mm barrel print',
  deliveryDays: 4,
}
export type ProductConfig = typeof penConfig
