// AmrShop, designed and built by Dev MosabbiR

// The product catalogue. Each product keeps its own folder; this file
// only gathers them for the shop pages.
import { mugConfig } from './mug/product.config'
import { bottleConfig } from './bottle/product.config'
import { plateConfig } from './plate/product.config'
import { penConfig } from './pen/product.config'
import { mugPhoto } from './mug/mockup'
import { bottlePhoto } from './bottle/mockup'
import { platePhoto } from './plate/mockup'
import { penPhoto } from './pen/mockup'
import type { PhotoMockup, ProductId } from '../../lib/shared/types'

export const PRODUCTS = [mugConfig, bottleConfig, plateConfig, penConfig]
export const productById = (id: ProductId) => PRODUCTS.find((p) => p.id === id) ?? mugConfig

// Real photo mockup for every product: photo path, measured print area,
// printable surface edges and silhouette for color tinting.
export const PHOTO_MOCKUPS: Record<ProductId, PhotoMockup> = {
  mug: mugPhoto, bottle: bottlePhoto, plate: platePhoto, pen: penPhoto,
}
export const PRINT_AREAS: Record<ProductId, { x: number; y: number; w: number; h: number }> = {
  mug: mugPhoto.print, bottle: bottlePhoto.print,
  plate: platePhoto.print, pen: penPhoto.print,
}
