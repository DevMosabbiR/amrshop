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
  // The photo product is matte black. Other colors shift the finish of
  // the real photo inside the pen silhouette.
  colors: [
    { name: 'Black', hex: '#1c1c1e' },
    { name: 'Silver', hex: '#c8c9cc' },
    { name: 'Gold', hex: '#d9b26a' },
    { name: 'Navy', hex: '#27354d' },
    { name: 'Coral', hex: '#ff6a3d' },
  ],
  printSize: '60 x 8 mm barrel print',
  deliveryDays: 4,
}
export type ProductConfig = typeof penConfig
