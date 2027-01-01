// AmrShop, designed and built by Dev MosabbiR

// Canvas drawing of the Steel Bottle body with light and shade, so the
// 360 preview feels like a real product. A real 3D model can replace
// this drawing later without touching the editor.
import { bodyGradient, roundRect, shade } from '../../../lib/shared/canvas-color'

export function drawBottle(ctx: CanvasRenderingContext2D, W: number, H: number, color: string) {

  const x = W * 0.355, y = H * 0.30, w = W * 0.29, h = H * 0.56
  // cap and neck
  ctx.fillStyle = shade(color, -55)
  roundRect(ctx, W * 0.44, H * 0.13, W * 0.12, H * 0.075, 10); ctx.fill()
  ctx.fillStyle = bodyGradient(ctx, W * 0.435, W * 0.13, color)
  roundRect(ctx, W * 0.435, H * 0.20, W * 0.13, H * 0.06, 8); ctx.fill()
  // shoulders and body
  ctx.fillStyle = bodyGradient(ctx, x, w, color)
  ctx.beginPath()
  ctx.moveTo(W * 0.435, H * 0.255)
  ctx.quadraticCurveTo(x, H * 0.30, x, y + H * 0.06)
  ctx.lineTo(x, y + h - W * 0.04)
  ctx.quadraticCurveTo(x, y + h, x + W * 0.04, y + h)
  ctx.lineTo(x + w - W * 0.04, y + h)
  ctx.quadraticCurveTo(x + w, y + h, x + w, y + h - W * 0.04)
  ctx.lineTo(x + w, y + H * 0.06)
  ctx.quadraticCurveTo(x + w, H * 0.30, W * 0.565, H * 0.255)
  ctx.closePath(); ctx.fill()
}
