// AmrShop, designed and built by Dev MosabbiR

// Canvas drawing of the Ceramic Plate body with light and shade, so the
// 360 preview feels like a real product. A real 3D model can replace
// this drawing later without touching the editor.
import { bodyGradient, roundRect, shade } from '../../../lib/shared/canvas-color'

export function drawPlate(ctx: CanvasRenderingContext2D, W: number, H: number, color: string) {

  const cx = W / 2, cy = H * 0.52
  const g = ctx.createRadialGradient(cx - W * 0.12, cy - H * 0.14, W * 0.05, cx, cy, W * 0.40)
  g.addColorStop(0, shade(color, 30)); g.addColorStop(0.72, shade(color, 4)); g.addColorStop(1, shade(color, -38))
  ctx.fillStyle = g
  ctx.beginPath(); ctx.ellipse(cx, cy, W * 0.39, H * 0.39, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = shade(color, -26); ctx.lineWidth = 3
  ctx.beginPath(); ctx.ellipse(cx, cy, W * 0.315, H * 0.315, 0, 0, Math.PI * 2); ctx.stroke()
  ctx.fillStyle = shade(color, 14)
  ctx.beginPath(); ctx.ellipse(cx, cy, W * 0.305, H * 0.305, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.4)'
  ctx.beginPath(); ctx.ellipse(cx - W * 0.17, cy - H * 0.22, W * 0.13, H * 0.035, -0.6, 0, Math.PI * 2); ctx.fill()
}
