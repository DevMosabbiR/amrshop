// AmrShop, designed and built by Dev MosabbiR

// Everything about the Ceramic Plate lives in this folder.
// Prices are placeholder BDT prices. Dev will set the real prices here.
import type { ProductId } from '../../../lib/shared/types'

export const plateConfig = {
  id: 'plate' as ProductId,
  name: 'Ceramic Plate',
  tagline: 'A gift that sits on the table',
  description: 'A beautiful ceramic plate with your photo or artwork in the center. Made for weddings, anniversaries and proud shelves.',
  price: 650,
  // The photo product is white ceramic. Other colors are soft tints that
  // keep the real shading of the photo.
  colors: [
    { name: 'White', hex: '#ffffff' },
    { name: 'Cream', hex: '#f3e7d3' },
    { name: 'Sky', hex: '#d7e6ef' },
    { name: 'Blush', hex: '#f2d7d5' },
    { name: 'Sage', hex: '#dde5d5' },
  ],
  printSize: '180 mm center print',
  deliveryDays: 4,
}
export type ProductConfig = typeof plateConfig
