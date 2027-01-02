// AmrShop, designed and built by Dev MosabbiR

// The customer design rendered onto a texture that wraps the true 3D
// product surface. Cylinder products print on the front half of the
// wrap. The plate prints on its round top face. The dashed guide is
// drawn into the texture only while the studio guide is on.
import * as THREE from 'three'
import type { DesignElement, ProductId } from '../../lib/shared/types'
import { drawElement } from './render'

export function makeDesignTexture(
  productId: ProductId, elements: DesignElement[], showGuide: boolean,
  onReady: () => void,
): THREE.CanvasTexture {
  const isPlate = productId === 'plate'
  // Texture size follows each surface shape, so print is never
  // stretched or squashed on the real product form.
  const dims: Record<string, [number, number]> = {
    mug: [2048, 400], bottle: [1800, 1120], pen: [720, 980], plate: [1400, 1400],
  }
  const [cw, ch] = dims[productId] ?? [2048, 600]
  const canvas = document.createElement('canvas')
  canvas.width = cw
  canvas.height = ch
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const area = isPlate
      ? { x: 150, y: 150, w: 1100, h: 1100 }
      : productId === 'pen'
        ? { x: 210, y: 70, w: 300, h: 840 }
        : productId === 'bottle'
          ? { x: 530, y: 70, w: 740, h: 980 }
          : { x: 664, y: 36, w: 720, h: 328 }
    elements.forEach((el) => drawElement(ctx, el, area, onReady))
    if (showGuide) {
      ctx.save()
      ctx.strokeStyle = 'rgba(255,106,61,0.95)'
      ctx.lineWidth = 5
      ctx.setLineDash([22, 16])
      if (isPlate) {
        ctx.beginPath()
        ctx.arc(700, 700, 552, 0, Math.PI * 2)
        ctx.stroke()
      } else {
        ctx.strokeRect(area.x, area.y, area.w, area.h)
      }
      ctx.restore()
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
