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
  colors: [
    { name: 'White', hex: '#ffffff' },
    { name: 'Sand', hex: '#e8dcc4' },
    { name: 'Charcoal', hex: '#2b2b2e' },
    { name: 'Coral', hex: '#ff6a3d' },
    { name: 'Sage', hex: '#b7c4ad' },
  ],
  printSize: '180 x 120 mm wrap print',
  deliveryDays: 4,
}
export type ProductConfig = typeof bottleConfig
