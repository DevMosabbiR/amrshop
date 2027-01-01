// AmrShop, designed and built by Dev MosabbiR

// Product card 3D stage. Same glossy model and hand rotation as the
// hero and studio, tuned for the shelf: the viewer mounts only when
// the card nears the screen, rendering pauses offscreen inside the
// viewer, and a warm placeholder holds the space until then.
import { useEffect, useRef, useState } from 'react'
import type { DesignElement, ProductId } from '../../lib/shared/types'
import LazyProduct3D from './LazyProduct3D'

interface Props {
  productId: ProductId
  color: string
  elements: DesignElement[]
  name: string
}

export default function CardProduct3D({ productId, color, elements, name }: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || near) return
    const io = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) setNear(true) },
      { rootMargin: '320px 0px' },
    )
    io.observe(stage)
    return () => io.disconnect()
  }, [near])

  return (
    <div ref={stageRef} className="card-3d-stage">
      <span className="press-mark press-mark-tl">+</span>
      <span className="press-mark press-mark-tr">+</span>
      <span className="card-3d-badge">Live 3D</span>
      {near ? (
        <LazyProduct3D
          productId={productId}
          color={color}
          elements={elements}
          height="100%"
          variant="card"
          autoRotate
          label={`${name} in true 3D. Drag sideways to turn the whole product.`}
        />
      ) : (
        <div className="card-3d-placeholder">Preparing your 3D product</div>
      )}
    </div>
  )
}
