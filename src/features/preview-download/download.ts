// AmrShop, designed and built by Dev MosabbiR

// Customer preview downloads. Renders a fresh high resolution copy of
// the mockup, then downloads it as PNG or JPEG.
import type { DesignElement, ProductId } from '../../lib/shared/types'
import { renderMockup } from '../mockup-3d/render'

export function downloadPreview(
  productId: ProductId, color: string, elements: DesignElement[],
  angle: number, format: 'png' | 'jpeg', name: string,
) {
  const canvas = document.createElement('canvas')
  canvas.width = 1400; canvas.height = 1400
  renderMockup(canvas, {
    productId, color, elements, angle, zoom: 1,
    background: format === 'jpeg' ? '#fffaf2' : null,
    onReady: () => {},
  })
  const a = document.createElement('a')
  a.href = canvas.toDataURL(`image/${format}`, 0.94)
  a.download = `${name}-preview.${format === 'png' ? 'png' : 'jpg'}`
  a.click()
}
