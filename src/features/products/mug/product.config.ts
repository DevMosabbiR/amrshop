// AmrShop, designed and built by Dev MosabbiR

// Everything about the Ceramic Mug lives in this folder.
// Prices are placeholder BDT prices. Dev will set the real prices here.
import type { ProductId } from '../../../lib/shared/types'

export const mugConfig = {
  id: 'mug' as ProductId,
  name: 'Ceramic Mug',
  tagline: 'Your photo, your morning ritual',
  description: 'A glossy ceramic mug with your design printed in rich color. Perfect for gifts, office desks and slow mornings.',
  price: 450,
  colors: [
    { name: 'White', hex: '#ffffff' },
    { name: 'Cream', hex: '#f3e7d3' },
    { name: 'Charcoal', hex: '#2b2b2e' },
    { name: 'Coral', hex: '#ff6a3d' },
    { name: 'Sky', hex: '#bcd9ea' },
  ],
  printSize: '200 x 90 mm wrap print',
  deliveryDays: 4,
}
export type ProductConfig = typeof mugConfig
