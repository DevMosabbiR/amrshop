// AmrShop, designed and built by Dev MosabbiR

// Canvas drawing of the Metal Pen body with light and shade, so the
// 360 preview feels like a real product. A real 3D model can replace
// this drawing later without touching the editor.
import { bodyGradient, roundRect, shade } from '../../../lib/shared/canvas-color'

export function drawPen(ctx: CanvasRenderingContext2D, W: number, H: number, color: string) {

  const x = W * 0.445, w = W * 0.11
  // clip
  ctx.fillStyle = shade(color, -60)
  roundRect(ctx, x + w - 6, H * 0.17, 12, H * 0.20, 6); ctx.fill()
  // barrel
  ctx.fillStyle = bodyGradient(ctx, x, w, color)
  roundRect(ctx, x, H * 0.13, w, H * 0.62, w / 2); ctx.fill()
  // ring
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(x, H * 0.735, w, H * 0.018)
  // tip
  const tg = ctx.createLinearGradient(x, 0, x + w, 0)
  tg.addColorStop(0, '#8a8f96'); tg.addColorStop(0.5, '#e8ebee'); tg.addColorStop(1, '#7c8188')
  ctx.fillStyle = tg
  ctx.beginPath(); ctx.moveTo(x + 4, H * 0.755); ctx.lineTo(x + w - 4, H * 0.755); ctx.lineTo(W / 2, H * 0.885); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#33373d'
  ctx.beginPath(); ctx.arc(W / 2, H * 0.888, 5, 0, Math.PI * 2); ctx.fill()
}
