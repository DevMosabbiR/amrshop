// AmrShop, designed and built by Dev MosabbiR

// Small shared building blocks used across the shop.
import { useEffect, useState } from 'react'
import { store } from '../../lib/storage/local-store'

export function useStoreVersion() {
  const [, setV] = useState(0)
  useEffect(() => {
    const fn = () => setV((v) => v + 1)
    window.addEventListener('amrshop-store', fn)
    return () => window.removeEventListener('amrshop-store', fn)
  }, [])
}

export function Qty({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, border: '1.5px solid var(--line)', borderRadius: 999, padding: 4, background: '#fff' }}>
      <button className="chip" style={{ border: 0 }} onClick={() => onChange(Math.max(1, value - 1))} aria-label="Less">−</button>
      <strong style={{ minWidth: 28, textAlign: 'center' }}>{value}</strong>
      <button className="chip" style={{ border: 0 }} onClick={() => onChange(Math.min(999, value + 1))} aria-label="More">+</button>
    </div>
  )
}

export function Empty({ title, hint, action }: { title: string; hint: string; action?: React.ReactNode }) {
  return (
    <div className="card" style={{ padding: 44, textAlign: 'center' }}>
      <h3 style={{ fontSize: 22, marginBottom: 8 }}>{title}</h3>
      <p className="muted" style={{ margin: '0 auto 20px', maxWidth: 420 }}>{hint}</p>
      {action}
    </div>
  )
}

export const cartCount = () => store.cart().reduce((s, i) => s + i.quantity, 0)
