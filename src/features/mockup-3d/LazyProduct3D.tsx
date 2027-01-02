// AmrShop, designed and built by Dev MosabbiR

// Lazy shell so Three.js loads only where a true 3D product is
// shown. While the viewer chunk downloads the stage shows a
// spinner, and a failed download offers a retry instead of a
// blank stage.
import { useEffect, useState } from 'react'
import type { ComponentProps, ComponentType } from 'react'
import type Product3DViewerType from './Product3DViewer'
import { loadProduct3DViewer } from '../design-editor/preload-studio'

type ViewerProps = ComponentProps<typeof Product3DViewerType>

export default function LazyProduct3D(props: ViewerProps) {
  const [Viewer, setViewer] = useState<ComponentType<ViewerProps> | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    setFailed(false)
    loadProduct3DViewer()
      .then((m) => { if (alive) setViewer(() => m.default) })
      .catch(() => { if (alive) setFailed(true) })
    return () => { alive = false }
  }, [attempt])

  if (failed) {
    return (
      <div className="preview-loading" style={{ height: props.height ?? 540 }}>
        <p>The 3D preview could not load.</p>
        <button className="btn primary small" onClick={() => setAttempt((n) => n + 1)}>
          Try again
        </button>
      </div>
    )
  }
  if (!Viewer) {
    return (
      <div className="preview-loading" style={{ height: props.height ?? 540 }} role="status" aria-live="polite">
        <div className="studio-spinner" aria-hidden="true" />
        <p>Preparing your 3D preview</p>
      </div>
    )
  }
  return <Viewer {...props} />
}
