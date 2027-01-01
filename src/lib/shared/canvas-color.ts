// AmrShop, designed and built by Dev MosabbiR

// Small color helpers for canvas shading.
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = Math.min(255, Math.max(0, (n >> 16) + amt))
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt))
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt))
  return `rgb(${r},${g},${b})`
}
export function bodyGradient(ctx: CanvasRenderingContext2D, x: number, w: number, color: string) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0)
  g.addColorStop(0, shade(color, -42))
  g.addColorStop(0.22, shade(color, 18))
  g.addColorStop(0.5, shade(color, 42))
  g.addColorStop(0.78, shade(color, 6))
  g.addColorStop(1, shade(color, -52))
  return g
}
export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
