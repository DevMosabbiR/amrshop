// AmrShop, designed and built by Dev MosabbiR

// Admin print export. Text and shapes become real vector SVG so the
// printing press file never breaks. Uploaded photos are embedded as
// images inside the SVG, and a transparent PNG is offered beside it.
import type { DesignElement } from '../../lib/shared/types'
import { drawElement } from '../mockup-3d/render'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const S = 1200 // print canvas, square

function shapeSvg(el: DesignElement, cx: number, cy: number, size: number): string {
  const s = size / 2
  const fill = `fill="${el.color}"`
  if (el.shape === 'circle') return `<circle cx="${cx}" cy="${cy}" r="${s}" ${fill}/>`
  if (el.shape === 'rounded') return `<rect x="${cx - s}" y="${cy - s * 0.72}" width="${size}" height="${size * 0.72}" rx="${s * 0.35}" ${fill}/>`
  if (el.shape === 'line') return `<rect x="${cx - s}" y="${cy - size * 0.035}" width="${size}" height="${size * 0.07}" ${fill}/>`
  if (el.shape === 'star') {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? s * 0.45 : s
      const a = (i * Math.PI) / 5 - Math.PI / 2
      return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`
    }).join(' ')
    return `<polygon points="${pts}" ${fill}/>`
  }
  const d = `M ${cx} ${cy + s * 0.85} C ${cx - s * 1.3} ${cy - s * 0.1}, ${cx - s * 0.62} ${cy - s * 1.05}, ${cx} ${cy - s * 0.38} C ${cx + s * 0.62} ${cy - s * 1.05}, ${cx + s * 1.3} ${cy - s * 0.1}, ${cx} ${cy + s * 0.85} Z`
  return `<path d="${d}" ${fill}/>`
}

export function designToSvg(elements: DesignElement[], title: string): string {
  const body = elements.map((el) => {
    const cx = (el.x / 100) * S, cy = (el.y / 100) * S, size = (el.size / 100) * S
    const rot = el.rotation ? ` transform="rotate(${el.rotation} ${cx} ${cy})"` : ''
    if (el.kind === 'text') {
      const family = (el.fontFamily ?? 'Inter').split(',')[0].replace(/'/g, '')
      const lines = (el.text ?? '').split('\n')
      const tspans = lines.map((line, i) =>
        `<tspan x="${cx}" dy="${i === 0 ? -(lines.length - 1) * size * 0.59 + size * 0.35 : size * 1.18}">${esc(line)}</tspan>`).join('')
      return `<text${rot} font-family="${esc(family)}" font-size="${size}" font-weight="${el.bold ? 700 : 400}" font-style="${el.italic ? 'italic' : 'normal'}" fill="${el.color}" text-anchor="middle">${tspans}</text>`
    }
    if (el.kind === 'image' && el.src) {
      return `<image${rot} href="${el.src}" x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet"/>`
    }
    return `<g${rot}>${shapeSvg(el, cx, cy, size)}</g>`
  }).join('\n  ')
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- AmrShop print file: ${esc(title)} | Designed with AmrShop -->
<svg xmlns="http://www.w3.org/2000/svg" width="120mm" height="120mm" viewBox="0 0 ${S} ${S}">
  ${body}
</svg>`
}

function saveBlob(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}

export function downloadSvg(elements: DesignElement[], name: string) {
  saveBlob(new Blob([designToSvg(elements, name)], { type: 'image/svg+xml' }), `${name}-print.svg`)
}

export function downloadTransparentPng(elements: DesignElement[], name: string) {
  const canvas = document.createElement('canvas')
  canvas.width = S; canvas.height = S
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const draw = () => elements.forEach((el) =>
    drawElement(ctx, el, { x: 0, y: 0, w: S, h: S }, () => {}))
  draw()
  // give uploaded images a moment to decode, then export
  setTimeout(() => { ctx.clearRect(0, 0, S, S); draw(); canvas.toBlob((b) => b && saveBlob(b, `${name}-print.png`), 'image/png') }, 350)
}
