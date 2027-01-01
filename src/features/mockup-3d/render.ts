// AmrShop, designed and built by Dev MosabbiR

// Renders a product with the customer design on it.
// angle 0 is the front, 180 is the back. Dragging changes the angle and
// the design wraps with light, shade and shadow so it feels three
// dimensional. Real 3D models can replace this renderer later.
import type { DesignElement, ProductId } from '../../lib/shared/types'
import { PRINT_AREAS, PRODUCT_DRAW } from '../products'
import { roundRect } from '../../lib/shared/canvas-color'

const imageCache = new Map<string, HTMLImageElement>()
export function loadImage(src: string, onReady: () => void): HTMLImageElement {
  let img = imageCache.get(src)
  if (!img) {
    img = new Image()
    img.onload = onReady
    img.src = src
    imageCache.set(src, img)
  }
  return img
}

export function drawElement(
  ctx: CanvasRenderingContext2D, el: DesignElement,
  area: { x: number; y: number; w: number; h: number },
  onReady: () => void,
) {
  const cx = area.x + (el.x / 100) * area.w
  const cy = area.y + (el.y / 100) * area.h
  const size = (el.size / 100) * area.w
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((el.rotation * Math.PI) / 180)
  ctx.fillStyle = el.color
  ctx.strokeStyle = el.color
  if (el.kind === 'text') {
    const weight = el.bold ? '700' : '400'
    const style = el.italic ? 'italic' : 'normal'
    ctx.font = `${style} ${weight} ${size}px ${el.fontFamily ?? 'Inter, sans-serif'}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const lines = (el.text ?? '').split('\n')
    lines.forEach((line, i) =>
      ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * size * 1.18))
  } else if (el.kind === 'image' && el.src) {
    const img = loadImage(el.src, onReady)
    if (img.complete && img.naturalWidth) {
      const ratio = img.naturalHeight / img.naturalWidth
      ctx.drawImage(img, -size / 2, (-size * ratio) / 2, size, size * ratio)
    }
  } else if (el.kind === 'shape') {
    const s = size / 2
    ctx.beginPath()
    if (el.shape === 'circle') { ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill() }
    else if (el.shape === 'rounded') { roundRect(ctx, -s, -s * 0.72, size, size * 0.72, s * 0.35); ctx.fill() }
    else if (el.shape === 'line') { ctx.fillRect(-s, -size * 0.035, size, size * 0.07) }
    else if (el.shape === 'star') {
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? s * 0.45 : s
        const a = (i * Math.PI) / 5 - Math.PI / 2
        const px = Math.cos(a) * r, py = Math.sin(a) * r
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
      }
      ctx.closePath(); ctx.fill()
    } else if (el.shape === 'heart') {
      ctx.moveTo(0, s * 0.85)
      ctx.bezierCurveTo(-s * 1.3, -s * 0.1, -s * 0.62, -s * 1.05, 0, -s * 0.38)
      ctx.bezierCurveTo(s * 0.62, -s * 1.05, s * 1.3, -s * 0.1, 0, s * 0.85)
      ctx.fill()
    }
  }
  ctx.restore()
}

export interface RenderOptions {
  productId: ProductId
  color: string
  elements: DesignElement[]
  angle: number
  zoom: number
  background?: string | null
  showPrintGuide?: boolean
  onReady: () => void
}

export function renderMockup(canvas: HTMLCanvasElement, o: RenderOptions) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const W = canvas.width, H = canvas.height
  ctx.clearRect(0, 0, W, H)
  if (o.background) { ctx.fillStyle = o.background; ctx.fillRect(0, 0, W, H) }

  ctx.save()
  ctx.translate(W / 2, H / 2)
  ctx.scale(o.zoom, o.zoom)
  ctx.translate(-W / 2, -H / 2)

  // floor shadow
  const shadow = ctx.createRadialGradient(W / 2, H * 0.885, 10, W / 2, H * 0.885, W * 0.34)
  shadow.addColorStop(0, 'rgba(43,32,24,0.30)')
  shadow.addColorStop(1, 'rgba(43,32,24,0)')
  ctx.fillStyle = shadow
  ctx.beginPath(); ctx.ellipse(W / 2, H * 0.885, W * 0.34, H * 0.045, 0, 0, Math.PI * 2); ctx.fill()

  const rad = (o.angle * Math.PI) / 180
  const facing = Math.cos(rad) // 1 front, -1 back
  const squeeze = 0.86 + 0.14 * Math.abs(facing)

  ctx.save()
  ctx.translate(W / 2, 0)
  ctx.scale(squeeze, 1)
  ctx.translate(-W / 2, 0)
  PRODUCT_DRAW[o.productId](ctx, W, H, o.color)
  ctx.restore()

  // design, wrapped by the viewing angle
  const pa = PRINT_AREAS[o.productId]
  const area = { x: pa.x * W, y: pa.y * H, w: pa.w * W, h: pa.h * H }
  const visible = Math.abs(facing)
  if (visible > 0.04) {
    ctx.save()
    ctx.beginPath(); ctx.rect(area.x - 6, area.y - 6, area.w + 12, area.h + 12); ctx.clip()
    ctx.translate(W / 2, 0)
    ctx.scale(facing, 1)
    ctx.translate(-W / 2, 0)
    ctx.globalAlpha = 0.25 + 0.75 * visible
    o.elements.forEach((el) => drawElement(ctx, el, area, o.onReady))
    ctx.restore()
    // moving light across the design sells the curve
    const light = ctx.createLinearGradient(area.x, 0, area.x + area.w, 0)
    const lx = 0.5 + Math.sin(rad) * 0.42
    light.addColorStop(Math.max(0, lx - 0.28), 'rgba(0,0,0,0.10)')
    light.addColorStop(Math.min(1, Math.max(0, lx)), 'rgba(255,255,255,0.16)')
    light.addColorStop(Math.min(1, lx + 0.28), 'rgba(0,0,0,0.12)')
    ctx.save()
    ctx.beginPath(); ctx.rect(area.x, area.y, area.w, area.h); ctx.clip()
    ctx.fillStyle = light; ctx.fillRect(area.x, area.y, area.w, area.h)
    ctx.restore()
  }

  if (o.showPrintGuide) {
    ctx.save()
    ctx.strokeStyle = 'rgba(255,106,61,0.85)'
    ctx.setLineDash([8, 7]); ctx.lineWidth = 2
    ctx.strokeRect(area.x, area.y, area.w, area.h)
    ctx.restore()
  }
  ctx.restore()
}
