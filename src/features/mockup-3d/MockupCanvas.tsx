// AmrShop, designed and built by Dev MosabbiR

// Real product photo with the design printed on its surface.
// Drag to rotate a full 360 degrees. Scroll or pinch is left to the page;
// zoom has its own control in the editor and product page.
import { useEffect, useRef, useState } from 'react'
import type { DesignElement, ProductId } from '../../lib/shared/types'
import { renderMockup } from './render'

interface Props {
  productId: ProductId
  color: string
  elements: DesignElement[]
  angle: number
  onAngle: (a: number) => void
  zoom?: number
  showPrintGuide?: boolean
  className?: string
  canvasRef?: React.RefObject<HTMLCanvasElement>
}

export default function MockupCanvas(p: Props) {
  const inner = useRef<HTMLCanvasElement>(null)
  const ref = p.canvasRef ?? inner
  const [, setTick] = useState(0)
  const drag = useRef<{ x: number; angle: number } | null>(null)

  useEffect(() => {
    if (ref.current) {
      renderMockup(ref.current, {
        productId: p.productId, color: p.color, elements: p.elements,
        angle: p.angle, zoom: p.zoom ?? 1, background: null,
        showPrintGuide: p.showPrintGuide,
        onReady: () => setTick((t) => t + 1),
      })
    }
  })

  const down = (x: number) => { drag.current = { x, angle: p.angle } }
  const move = (x: number) => {
    if (!drag.current) return
    p.onAngle(((drag.current.angle + (x - drag.current.x) * 0.55) % 360 + 360) % 360)
  }
  return (
    <canvas
      ref={ref} width={900} height={1200} className={p.className}
      style={{ touchAction: 'pan-y', cursor: 'grab', width: '100%', height: 'auto', display: 'block', borderRadius: 14 }}
      onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); down(e.clientX) }}
      onPointerMove={(e) => move(e.clientX)}
      onPointerUp={() => { drag.current = null }}
      aria-label="360 degree product preview. Drag to rotate."
    />
  )
}
