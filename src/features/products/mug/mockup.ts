// AmrShop, designed and built by Dev MosabbiR

// Canvas drawing of the Ceramic Mug body with light and shade, so the
// 360 preview feels like a real product. A real 3D model can replace
// this drawing later without touching the editor.
import { bodyGradient, roundRect, shade } from '../../../lib/shared/canvas-color'

export function drawMug(ctx: CanvasRenderingContext2D, W: number, H: number, color: string) {

  const x = W * 0.27, y = H * 0.26, w = W * 0.46, h = H * 0.56
  // handle
  ctx.strokeStyle = shade(color, -18); ctx.lineWidth = W * 0.045
  ctx.beginPath(); ctx.arc(x + w + W * 0.015, y + h * 0.48, h * 0.27, -1.25, 1.25); ctx.stroke()
  ctx.strokeStyle = shade(color, 26); ctx.lineWidth = W * 0.016
  ctx.beginPath(); ctx.arc(x + w + W * 0.008, y + h * 0.48, h * 0.27, -1.2, 1.2); ctx.stroke()
  // body
  ctx.fillStyle = bodyGradient(ctx, x, w, color)
  roundRect(ctx, x, y, w, h, W * 0.035); ctx.fill()
  // rim and coffee
  ctx.fillStyle = shade(color, -30)
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 4, w / 2, H * 0.028, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#4a2c1a'
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 4, w / 2 - 10, H * 0.021, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.beginPath(); ctx.ellipse(x + w * 0.36, y + 2, w * 0.16, H * 0.008, -0.2, 0, Math.PI * 2); ctx.fill()
}
