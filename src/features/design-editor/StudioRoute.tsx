// AmrShop, designed and built by Dev MosabbiR

// Studio route shell. Shows a clear loading screen while the
// studio chunk downloads, and a retry button if the download
// fails, so the customer never stares at a blank white page.
import { useEffect, useState } from 'react'
import type { ComponentType } from 'react'
import type { DesignElement, ProductId } from '../../lib/shared/types'
import type { Route } from '../../components/shop/Header'
import { loadDesignStudio } from './preload-studio'

type StudioProps = {
  productId: ProductId
  initial?: { color: string; elements: DesignElement[] }
  go: (r: Route) => void
}

export function StudioLoading({ label = 'Opening design studio' }: { label?: string }) {
  return (
    <main className="studio-loading" role="status" aria-live="polite">
      <div className="studio-loading-card">
        <div className="logo">Amr<span>Shop</span></div>
        <div className="studio-spinner" aria-hidden="true" />
        <p>{label}</p>
        <p className="muted">Preparing your product preview</p>
      </div>
    </main>
  )
}

export default function StudioRoute(props: StudioProps) {
  const [Studio, setStudio] = useState<ComponentType<StudioProps> | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    setFailed(false)
    loadDesignStudio()
      .then((m) => { if (alive) setStudio(() => m.default) })
      .catch(() => { if (alive) setFailed(true) })
    return () => { alive = false }
  }, [attempt])

  if (failed) {
    return (
      <main className="studio-loading">
        <div className="studio-loading-card">
          <div className="logo">Amr<span>Shop</span></div>
          <p>The design studio could not load.</p>
          <p className="muted">Please check your connection and try again.</p>
          <button className="btn primary" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      </main>
    )
  }
  if (!Studio) return <StudioLoading />
  return <Studio {...props} />
}
