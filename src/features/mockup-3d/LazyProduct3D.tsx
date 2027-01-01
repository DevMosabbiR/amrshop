// AmrShop, designed and built by Dev MosabbiR

// Lazy shell so Three.js loads only where a true 3D product is shown.
import { Suspense, lazy } from 'react'
import type { ComponentProps } from 'react'
import type Product3DViewerType from './Product3DViewer'

const Product3DViewer = lazy(() => import('./Product3DViewer'))

export default function LazyProduct3D(props: ComponentProps<typeof Product3DViewerType>) {
  return (
    <Suspense fallback={
      <div style={{
        height: props.height ?? 540, display: 'grid', placeItems: 'center',
        color: 'var(--muted)', fontWeight: 600,
      }}>
        Preparing your 3D product
      </div>
    }>
      <Product3DViewer {...props} />
    </Suspense>
  )
}
