// AmrShop, designed and built by Dev MosabbiR

// The product catalogue. Each product keeps its own folder; this file
// only gathers them for the shop pages.
import { mugConfig } from './mug/product.config'
import { bottleConfig } from './bottle/product.config'
import { plateConfig } from './plate/product.config'
import { penConfig } from './pen/product.config'
import { mugPrintArea } from './mug/print-area'
import { bottlePrintArea } from './bottle/print-area'
import { platePrintArea } from './plate/print-area'
import { penPrintArea } from './pen/print-area'
import { drawMug } from './mug/mockup'
import { drawBottle } from './bottle/mockup'
import { drawPlate } from './plate/mockup'
import { drawPen } from './pen/mockup'
import type { ProductId } from '../../lib/shared/types'

export const PRODUCTS = [mugConfig, bottleConfig, plateConfig, penConfig]
export const productById = (id: ProductId) => PRODUCTS.find((p) => p.id === id) ?? mugConfig

export const PRINT_AREAS: Record<ProductId, { x: number; y: number; w: number; h: number }> = {
  mug: mugPrintArea, bottle: bottlePrintArea, plate: platePrintArea, pen: penPrintArea,
}
export const PRODUCT_DRAW: Record<ProductId, (ctx: CanvasRenderingContext2D, W: number, H: number, color: string) => void> = {
  mug: drawMug, bottle: drawBottle, plate: drawPlate, pen: drawPen,
}
