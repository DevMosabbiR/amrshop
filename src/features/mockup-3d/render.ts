// AmrShop, designed and built by Dev MosabbiR

// Real photo mockup renderer. Every product is a photorealistic lifestyle
// photo of the blank product. The customer design is composited onto the
// measured print area of that photo, wrapped around the curved surface,
// shaded by the light already in the picture, and clipped so it can never
// spill outside the product. Dragging rotates the design around the
// surface: front, compressed side, hidden back.
import type { DesignElement, MaskPart, PhotoMockup, ProductId } from '../../lib/shared/types'
import { adminProductById, photoMockupFor } from '../products/registry'
import { roundRect } from '../../lib/shared/canvas-color'

const imageCache = new Map<string, HTMLImageElement>()
const imageListeners = new Map<string, Set<() => void>>()
export function loadImage(src: string, onReady: () => void): HTMLImageElement {
  let img = imageCache.get(src)
  if (!img) {
    img = new Image()
    const listeners = new Set<() => void>()
    imageListeners.set(src, listeners)
    img.onload = () => listeners.forEach((fn) => fn())
    img.src = src
    imageCache.set(src, img)
  }
  if (!img.complete) imageListeners.get(src)?.add(onReady)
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
  ctx.globalAlpha = el.opacity ?? 1
  ctx.translate(cx, cy)
  ctx.rotate((el.rotation * Math.PI) / 180)
  ctx.fillStyle = el.color
  ctx.strokeStyle = el.color
  if (el.kind === 'text') {
    const weight = el.bold ? '700' : '400'
    const style = el.italic ? 'italic' : 'normal'
    ctx.font = `${style} ${weight} ${size}px ${el.fontFamily ?? 'Inter, sans-serif'}`
    ctx.textAlign = el.align ?? 'center'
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

// Color options on dark photo products shift the hue of the real photo.
// Keyed by the swatch hex from each product config.
const DARK_TINTS: Record<string, string> = {
  // bottle, matte navy in the photo
  '#1c1c1e': 'saturate(0.12) brightness(0.48) contrast(1.05)',
  '#14707a': 'hue-rotate(-48deg) saturate(1.05)',
  '#5b3a8e': 'hue-rotate(38deg) saturate(0.95)',
  '#7a2434': 'hue-rotate(128deg) saturate(0.8) brightness(0.88)',
  // pen, matte black in the photo
  '#c8c9cc': 'saturate(0) brightness(2.7) contrast(0.82)',
  '#d9b26a': 'sepia(1) saturate(2.1) hue-rotate(-16deg) brightness(1.3)',
  '#27354d': 'sepia(0.85) saturate(2.4) hue-rotate(178deg) brightness(1.15)',
  '#ff6a3d': 'sepia(1) saturate(3.2) hue-rotate(-32deg) brightness(1.35)',
}
// Colors saved by the old drawn mockup, mapped to the nearest photo color.
const LEGACY_COLORS: Record<string, string> = {
  '#e8dcc4': '#2b44a0', '#2b2b2e': '#1c1c1e', '#b7c4ad': '#14707a',
}

interface Geo { dx: number; dy: number; dw: number; dh: number }

function photoGeo(photo: PhotoMockup, img: HTMLImageElement, W: number, H: number): Geo {
  const ratio = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1.5
  const dw = Math.max(W, H / ratio) * photo.zoom
  const dh = dw * ratio
  const dx = (W - dw) / 2
  const dy = Math.min(0, Math.max(H - dh, H / 2 - photo.focalY * dh))
  return { dx, dy, dw, dh }
}

function maskPath(ctx: CanvasRenderingContext2D, mask: MaskPart[], g: Geo) {
  const X = (f: number) => g.dx + f * g.dw
  const Y = (f: number) => g.dy + f * g.dh
  ctx.beginPath()
  for (const part of mask) {
    if (part.kind === 'roundRect') {
      roundRect(ctx, X(part.x), Y(part.y), part.w * g.dw, part.h * g.dh, part.r * g.dw)
    } else if (part.kind === 'ellipse') {
      ctx.moveTo(X(part.cx) + part.rx * g.dw, Y(part.cy))
      ctx.ellipse(X(part.cx), Y(part.cy), part.rx * g.dw, part.ry * g.dh, 0, 0, Math.PI * 2)
    } else if (part.kind === 'ring') {
      ctx.moveTo(X(part.cx) + part.rx * g.dw, Y(part.cy))
      ctx.ellipse(X(part.cx), Y(part.cy), part.rx * g.dw, part.ry * g.dh, 0, 0, Math.PI * 2)
      ctx.moveTo(X(part.cx) + part.irx * g.dw, Y(part.cy))
      ctx.ellipse(X(part.cx), Y(part.cy), part.irx * g.dw, part.iry * g.dh, 0, 0, Math.PI * 2, true)
    } else {
      part.points.forEach(([px, py], i) =>
        i === 0 ? ctx.moveTo(X(px), Y(py)) : ctx.lineTo(X(px), Y(py)))
      ctx.closePath()
    }
  }
}

// Recolor the product inside its silhouette only. Light products take a
// multiply tint so the photo shading shows through. Dark products shift
// hue with a filter redraw of the same photo, so matte texture stays real.
function tintProduct(
  ctx: CanvasRenderingContext2D, photo: PhotoMockup, img: HTMLImageElement,
  g: Geo, color: string,
) {
  const hex = (LEGACY_COLORS[color.toLowerCase()] ?? color).toLowerCase()
  if (hex === photo.baseColor.toLowerCase()) return
  ctx.save()
  maskPath(ctx, photo.mask, g)
  ctx.clip()
  if (photo.baseTone === 'light') {
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = hex
    ctx.fillRect(g.dx, g.dy, g.dw, g.dh)
  } else if (DARK_TINTS[hex]) {
    ctx.filter = DARK_TINTS[hex]
    ctx.drawImage(img, g.dx, g.dy, g.dw, g.dh)
    ctx.filter = 'none'
  }
  ctx.restore()
}

// The customer design drawn once onto its own transparent sheet, at twice
// the print area size so wrapped slices stay sharp.
function designSheet(
  elements: DesignElement[], w: number, h: number, onReady: () => void,
): HTMLCanvasElement {
  const sheet = document.createElement('canvas')
  sheet.width = Math.max(2, Math.round(w * 2))
  sheet.height = Math.max(2, Math.round(h * 2))
  const sctx = sheet.getContext('2d')
  if (sctx) {
    const area = { x: 0, y: 0, w: sheet.width, h: sheet.height }
    elements.forEach((el) => drawElement(sctx, el, area, onReady))
  }
  return sheet
}

export function renderMockup(canvas: HTMLCanvasElement, o: RenderOptions) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const W = canvas.width, H = canvas.height
  const photo = photoMockupFor(o.productId)
  const img = loadImage(photo.src, o.onReady)
  ctx.clearRect(0, 0, W, H)
  if (o.background) { ctx.fillStyle = o.background; ctx.fillRect(0, 0, W, H) }
  if (!img.complete || !img.naturalWidth) return

  const g = photoGeo(photo, img, W, H)
  const X = (f: number) => g.dx + f * g.dw
  const Y = (f: number) => g.dy + f * g.dh

  ctx.save()
  ctx.translate(W / 2, H / 2)
  ctx.scale(o.zoom, o.zoom)
  ctx.translate(-W / 2, -H / 2)

  // The real product photo, full frame. Admin added products may carry
  // photos from several angles; rotation crossfades between the nearest
  // two so the product itself turns, not only the design.
  const added = adminProductById(o.productId)
  const views = added
    ? ([
        [0, added.photos.front], [45, added.photos.angle], [90, added.photos.right],
        [180, added.photos.back], [270, added.photos.left],
      ] as [number, string | undefined][]).filter((v): v is [number, string] => Boolean(v[1]))
    : []
  if (views.length > 1) {
    const a = ((o.angle % 360) + 360) % 360
    let lo = views[views.length - 1], hi = views[0], mix = 0
    for (let i = 0; i < views.length; i++) {
      const next = views[(i + 1) % views.length]
      const span = ((next[0] - views[i][0]) % 360 + 360) % 360 || 360
      const off = ((a - views[i][0]) % 360 + 360) % 360
      if (off <= span) { lo = views[i]; hi = next; mix = span ? off / span : 0; break }
    }
    const loImg = loadImage(lo[1], o.onReady)
    const hiImg = loadImage(hi[1], o.onReady)
    if (loImg.complete && loImg.naturalWidth) ctx.drawImage(loImg, g.dx, g.dy, g.dw, g.dh)
    else ctx.drawImage(img, g.dx, g.dy, g.dw, g.dh)
    if (hiImg.complete && hiImg.naturalWidth && mix > 0.02) {
      ctx.save(); ctx.globalAlpha = mix
      ctx.drawImage(hiImg, g.dx, g.dy, g.dw, g.dh)
      ctx.restore()
    }
  } else {
    ctx.drawImage(img, g.dx, g.dy, g.dw, g.dh)
  }
  tintProduct(ctx, photo, img, g, o.color)

  const pa = photo.print
  const area = { x: X(pa.x), y: Y(pa.y), w: pa.w * g.dw, h: pa.h * g.dh }
  const rad = (o.angle * Math.PI) / 180

  if (o.elements.length) {
    const sheet = designSheet(o.elements, area.w, area.h, o.onReady)
    // Design is composited on its own layer first, so photo light and
    // curved shade touch only the printed pixels, never the product
    // around them. That keeps the photo seamless.
    const layer = document.createElement('canvas')
    layer.width = W; layer.height = H
    const lctx = layer.getContext('2d')
    if (lctx) {
      if (photo.shape === 'disc') {
        // Plate: design sits in the flat center circle and spins with the
        // plate like a turntable. Clipped to the circle, never the rim.
        lctx.beginPath()
        lctx.ellipse(area.x + area.w / 2, area.y + area.h / 2, area.w / 2, area.h / 2, 0, 0, Math.PI * 2)
        lctx.clip()
        lctx.translate(area.x + area.w / 2, area.y + area.h / 2)
        lctx.rotate(rad)
        lctx.globalAlpha = 0.97
        lctx.drawImage(sheet, -area.w / 2, -area.h / 2, area.w, area.h)
      } else if (photo.shape === 'flat') {
        // Flat surface: design printed straight, turning squeezes and
        // fades it like a card or box face rotating away.
        const facing = Math.cos(rad)
        if (Math.abs(facing) > 0.04) {
          lctx.beginPath()
          lctx.rect(area.x, area.y, area.w, area.h)
          lctx.clip()
          lctx.translate(area.x + area.w / 2, 0)
          lctx.scale(facing, 1)
          lctx.translate(-(area.x + area.w / 2), 0)
          lctx.globalAlpha = 0.3 + 0.7 * Math.abs(facing)
          lctx.drawImage(sheet, area.x, area.y, area.w, area.h)
        }
      } else {
        // Cylinder: mug, bottle and pen. The design sheet is drawn in thin
        // vertical slices. Each slice sits at its angle around the surface,
        // so rotation moves, compresses and fades it exactly like print on
        // a real curved product. Slices facing away are not drawn.
        const left = X(photo.surface.left), right = X(photo.surface.right)
        const centerX = (left + right) / 2
        const radius = (right - left) / 2
        const halfSpan = Math.asin(Math.min(0.98, area.w / 2 / radius))
        lctx.beginPath()
        lctx.rect(left, area.y, right - left, area.h)
        lctx.clip()
        const slices = 72
        for (let i = 0; i < slices; i++) {
          const u = (i + 0.5) / slices
          const phi = (u - 0.5) * 2 * halfSpan + rad
          const facing = Math.cos(phi)
          if (facing <= 0.03) continue
          const sx = centerX + radius * Math.sin(phi)
          const sliceW = Math.max(1, radius * facing * (2 * halfSpan / slices) * 1.6)
          lctx.globalAlpha = Math.min(1, 0.25 + facing) * 0.98
          lctx.drawImage(
            sheet,
            (i / slices) * sheet.width, 0, sheet.width / slices, sheet.height,
            sx - sliceW / 2, area.y, sliceW, area.h,
          )
        }
        lctx.globalAlpha = 1
        // Curved shade over the print only: darker toward both edges of
        // the surface, a soft highlight that travels as it turns.
        lctx.globalCompositeOperation = 'source-atop'
        const shade = lctx.createLinearGradient(left, 0, right, 0)
        const lx = 0.5 + Math.sin(rad) * 0.3
        shade.addColorStop(0, 'rgba(20,14,10,0.22)')
        shade.addColorStop(Math.max(0.02, lx - 0.22), 'rgba(20,14,10,0.04)')
        shade.addColorStop(Math.min(0.98, Math.max(0.02, lx)), 'rgba(255,255,255,0.10)')
        shade.addColorStop(Math.min(0.98, lx + 0.22), 'rgba(20,14,10,0.04)')
        shade.addColorStop(1, 'rgba(20,14,10,0.22)')
        lctx.fillStyle = shade
        lctx.fillRect(left, area.y, right - left, area.h)
        lctx.globalCompositeOperation = 'source-over'
      }
      ctx.drawImage(layer, 0, 0)
      // The photo light and texture over the print, masked to the design,
      // so the print sits in the surface instead of floating on it.
      const light = document.createElement('canvas')
      light.width = W; light.height = H
      const lightCtx = light.getContext('2d')
      if (lightCtx) {
        lightCtx.drawImage(img, g.dx, g.dy, g.dw, g.dh)
        lightCtx.globalCompositeOperation = 'destination-in'
        lightCtx.drawImage(layer, 0, 0)
        ctx.save()
        ctx.globalCompositeOperation = 'soft-light'
        ctx.globalAlpha = 0.55
        ctx.drawImage(light, 0, 0)
        ctx.restore()
      }
    }
  }

  if (o.showPrintGuide) {
    ctx.save()
    ctx.strokeStyle = 'rgba(255,106,61,0.9)'
    ctx.setLineDash([8, 7]); ctx.lineWidth = 2
    if (photo.shape === 'disc') {
      ctx.beginPath()
      ctx.ellipse(area.x + area.w / 2, area.y + area.h / 2, area.w / 2, area.h / 2, 0, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      ctx.strokeRect(area.x, area.y, area.w, area.h)
    }
    ctx.restore()
  }
  ctx.restore()
}
