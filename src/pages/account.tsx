// AmrShop, designed and built by Dev MosabbiR

// Customer account: saved designs, orders and tracking.
// Customer code only. This file imports nothing from admin folders.
import { useState } from 'react'
import { store } from '../lib/storage/local-store'
import { taka, type Order } from '../lib/shared/types'
import { ORDER_STEPS, statusLabel } from '../lib/shared/order-status'
import MockupCanvas from '../features/mockup-3d/MockupCanvas'
import { catalogueById } from '../features/products/registry'
import { Empty, useStoreVersion } from '../components/ui/ui'
import type { Route } from '../components/shop/Header'

export function TrackingTimeline({ order }: { order: Order }) {
  const current = ORDER_STEPS.findIndex((s) => s.id === order.status)
  if (order.status === 'cancelled') return <p style={{ color: '#b3261e', fontWeight: 700 }}>This order was cancelled.</p>
  return (
    <div style={{ display: 'grid', gap: 0, marginTop: 8 }}>
      {ORDER_STEPS.map((step, i) => {
        const done = i <= current
        return (
          <div key={step.id} style={{ display: 'flex', gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{
                width: 26, height: 26, borderRadius: '50%', display: 'grid', placeItems: 'center',
                fontSize: 13, fontWeight: 800, flexShrink: 0,
                background: done ? 'var(--coral)' : '#fff', color: done ? '#fff' : 'var(--muted)',
                border: done ? '2px solid var(--coral)' : '2px solid var(--line)',
              }}>{done ? '✓' : i + 1}</span>
              {i < ORDER_STEPS.length - 1 && (
                <span style={{ width: 2, flex: 1, minHeight: 26, background: i < current ? 'var(--coral)' : 'var(--line)' }} />
              )}
            </div>
            <div style={{ paddingBottom: 18 }}>
              <strong style={{ color: done ? 'var(--ink)' : 'var(--muted)' }}>{step.label}</strong>
              <div className="muted" style={{ fontSize: 14 }}>{step.hint}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function Account({ tab, go }: { tab?: string; go: (r: Route) => void }) {
  useStoreVersion()
  const [active, setActive] = useState(tab ?? 'orders')
  const designs = store.designs()
  const orders = store.orders()
  const tabs = [['orders', 'My orders'], ['tracking', 'Track order'], ['designs', 'My designs']] as const
  return (
    <main className="wrap" style={{ paddingTop: 44 }}>
      <p className="eyebrow">My account</p>
      <h1 style={{ fontSize: 'clamp(34px,5vw,50px)', margin: '10px 0 22px' }}>Your designs and orders</h1>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 26 }}>
        {tabs.map(([id, label]) => (
          <button key={id} className={active === id ? 'chip on' : 'chip'} onClick={() => setActive(id)}>{label}</button>
        ))}
      </div>

      {active === 'designs' && (
        designs.length ? (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' }}>
            {designs.map((d) => (
              <article key={d.id} className="card" style={{ overflow: 'hidden' }}>
                <div style={{ background: 'var(--cream)', padding: 8 }}>
                  <MockupCanvas productId={d.productId} color={d.productColor} elements={d.elements} angle={0} onAngle={() => {}} />
                </div>
                <div style={{ padding: 18 }}>
                  <strong>{d.name}</strong>
                  <div className="muted" style={{ fontSize: 13, margin: '4px 0 14px' }}>
                    {catalogueById(d.productId).name} · saved {new Date(d.createdAt).toLocaleDateString('en-GB')}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn coral small" onClick={() => go({ page: 'design', id: d.productId, designId: d.id })}>Edit and order</button>
                    <button className="btn ghost small" onClick={() => store.setDesigns(designs.filter((x) => x.id !== d.id))}>Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Empty title="No saved designs yet" hint="Open the studio, make something you love and tap Save design."
            action={<button className="btn coral" onClick={() => go({ page: 'products' })}>Start designing</button>} />
        )
      )}

      {(active === 'orders' || active === 'tracking') && (
        orders.length ? (
          <div style={{ display: 'grid', gap: 18 }}>
            {orders.map((order) => (
              <article key={order.id} className="card" style={{ padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ fontSize: 20 }}>Order {order.id}</h3>
                    <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>
                      {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                      {' · '}{order.payment}
                      {' · '}estimated delivery {new Date(order.estimatedDelivery).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="chip on">{statusLabel(order.status)}</span>
                    <div className="price" style={{ marginTop: 8 }}>{taka(order.total)}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '16px 0' }}>
                  {order.items.map((item) => (
                    <div key={item.id} style={{ width: 110, background: 'var(--cream)', borderRadius: 14, padding: 6 }}>
                      <MockupCanvas productId={item.productId} color={item.productColor} elements={item.elements} angle={0} onAngle={() => {}} />
                      <div style={{ fontSize: 12, textAlign: 'center', paddingBottom: 4 }}>{item.productName} × {item.quantity}</div>
                    </div>
                  ))}
                </div>
                {order.courierNote && <p style={{ background: 'var(--cream)', borderRadius: 12, padding: '10px 14px' }}>{order.courierNote}</p>}
                <TrackingTimeline order={order} />
              </article>
            ))}
          </div>
        ) : (
          <Empty title="No orders yet" hint="When you order, printing and courier progress will appear here step by step."
            action={<button className="btn coral" onClick={() => go({ page: 'products' })}>Browse products</button>} />
        )
      )}
    </main>
  )
}
