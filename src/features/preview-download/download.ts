// AmrShop, designed and built by Dev MosabbiR

// Customer preview downloads. Renders a fresh high resolution copy of the
// real photo mockup with the design printed on it, then downloads it as
// PNG or JPEG. Photos and fonts are loaded first so nothing is missing.
import type { DesignElement, ProductId } from '../../lib/shared/types'
import { renderMockup } from '../mockup-3d/render'
import { photoMockupFor } from '../products/registry'

function preload(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve()
    img.onerror = () => resolve()
    img.src = src
  })
}

export async function downloadPreview(
  productId: ProductId, color: string, elements: DesignElement[],
  angle: number, format: 'png' | 'jpeg', name: string,
) {
  const photo = photoMockupFor(productId)
  await Promise.all([
    preload(photo.src),
    ...elements.filter((el) => el.src).map((el) => preload(el.src as string)),
    document.fonts?.ready ?? Promise.resolve(),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = 1200; canvas.height = 1600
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
