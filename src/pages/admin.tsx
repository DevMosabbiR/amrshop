// AmrShop, designed and built by Dev MosabbiR

// Admin area. Separate from the customer side: this file imports no
// customer page or account component. Shared ground is only the order
// status names and types in lib/shared.
import { useState } from 'react'
import { store } from '../lib/storage/local-store'
import { taka, type Order, type OrderStatus } from '../lib/shared/types'
import { ORDER_STEPS, statusLabel } from '../lib/shared/order-status'
import { allProducts } from '../features/products/registry'
import AddProduct from '../features/admin-products/AddProduct'
import { FONTS, FONT_CATEGORIES } from '../features/design-editor/fonts/font-library'
import { TEMPLATES } from '../features/design-editor/templates'
import { downloadSvg, downloadTransparentPng } from '../features/print-export/export'
import MockupCanvas from '../features/mockup-3d/MockupCanvas'
import { Empty, useStoreVersion } from '../components/ui/ui'

type Tab = 'dashboard' | 'orders' | 'products' | 'library'

export default function Admin() {
  useStoreVersion()
  const [tab, setTab] = useState<Tab>('dashboard')
  const [, setCatalogueVersion] = useState(0)
  const orders = store.orders()
  const revenue = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)
  const active = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length

  const setStatus = (order: Order, status: OrderStatus) =>
    store.setOrders(orders.map((o) => (o.id === order.id ? { ...o, status } : o)))
  const setNote = (order: Order, courierNote: string) =>
    store.setOrders(orders.map((o) => (o.id === order.id ? { ...o, courierNote } : o)))

  const stat = (label: string, value: string, hint: string) => (
    <div className="card" style={{ padding: 24 }}>
      <div className="muted" style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.14em' }}>{label}</div>
      <div style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 34, margin: '8px 0 4px' }}>{value}</div>
      <div className="muted" style={{ fontSize: 14 }}>{hint}</div>
    </div>
  )

  return (
    <main className="wrap" style={{ paddingTop: 44 }}>
      <p className="eyebrow">Admin</p>
      <h1 style={{ fontSize: 'clamp(34px,5vw,50px)', margin: '10px 0 8px' }}>Shop control room</h1>
      <p className="muted" style={{ lineHeight: 1.7, maxWidth: 680 }}>
        Orders placed in this browser appear here. Change a status and the customer
        tracking timeline updates at once. Download the print file for every design.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '22px 0 26px' }}>
        {([['dashboard', 'Dashboard'], ['orders', `Orders (${orders.length})`], ['products', 'Products'], ['library', 'Fonts and templates']] as [Tab, string][]).map(([id, label]) => (
          <button key={id} className={tab === id ? 'chip on' : 'chip'} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === 'dashboard' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))' }}>
            {stat('Total orders', String(orders.length), 'All orders received')}
            {stat('In progress', String(active), 'Printing or on the way')}
            {stat('Revenue', taka(revenue), 'Excluding cancelled orders')}
            {stat('Saved designs', String(store.designs().length), 'Customer designs on this device')}
          </div>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 20, marginBottom: 14 }}>Orders by stage</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {ORDER_STEPS.map((s) => (
                <span key={s.id} className="chip">{s.label}: {orders.filter((o) => o.status === s.id).length}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        orders.length ? (
          <div style={{ display: 'grid', gap: 18 }}>
            {orders.map((order) => (
              <article key={order.id} className="card" style={{ padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h3 style={{ fontSize: 20 }}>Order {order.id}</h3>
                    <div className="muted" style={{ lineHeight: 1.7, marginTop: 6 }}>
                      {order.customerName} · {order.phone}<br />
                      {order.address}<br />
                      {order.payment} · {new Date(order.createdAt).toLocaleString('en-GB')}
                    </div>
                  </div>
                  <div style={{ minWidth: 220 }}>
                    <label>Status, shown to the customer</label>
                    <select value={order.status} onChange={(e) => setStatus(order, e.target.value as OrderStatus)}>
                      {ORDER_STEPS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <div className="price" style={{ marginTop: 12 }}>{taka(order.total)}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gap: 14, marginTop: 18 }}>
                  {order.items.map((item, i) => (
                    <div key={item.id} style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 14 }}>
                      <div style={{ width: 120, background: 'var(--cream)', borderRadius: 14, padding: 6 }}>
                        <MockupCanvas productId={item.productId} color={item.productColor} elements={item.elements} angle={0} onAngle={() => {}} />
                      </div>
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <strong>{item.productName} × {item.quantity}</strong>
                        <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>
                          Print file for the press. Text and shapes stay vector sharp in the SVG.
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button className="btn coral small" onClick={() => downloadSvg(item.elements, `${order.id}-${item.productId}-${i + 1}`)}>Download SVG</button>
                        <button className="btn ghost small" onClick={() => downloadTransparentPng(item.elements, `${order.id}-${item.productId}-${i + 1}`)}>Transparent PNG</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 16 }}>
                  <label>Courier note for the customer</label>
                  <input defaultValue={order.courierNote ?? ''} placeholder="Example: handed to courier, tracking code XYZ"
                    onBlur={(e) => setNote(order, e.target.value)} />
                </div>
                <p className="muted" style={{ fontSize: 13 }}>Current customer view: {statusLabel(order.status)}</p>
              </article>
            ))}
          </div>
        ) : (
          <Empty title="No orders yet" hint="Place a test order from the shop and it will appear here with its print files." />
        )
      )}

      {tab === 'products' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <AddProduct onChange={() => setCatalogueVersion((v) => v + 1)} />
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' }}>
            {allProducts().map((p) => (
              <div key={p.id} className="card" style={{ padding: 22 }}>
                <h3 style={{ fontSize: 20 }}>{p.name}</h3>
                <div className="price" style={{ margin: '8px 0' }}>{taka(p.price)}</div>
                <div className="muted" style={{ lineHeight: 1.7, fontSize: 14, wordBreak: 'break-word' }}>
                  Print: {p.printSize}<br />
                  Colors: {p.colors.map((c) => c.name).join(', ')}<br />
                  Ready in about {p.deliveryDays} days<br />
                  {p.adminAdded
                    ? 'Added from this panel with auto mockup'
                    : `Config file: src/features/products/${p.id}/product.config.ts`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'library' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 20, marginBottom: 12 }}>Font library: {FONTS.length} free fonts</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {FONT_CATEGORIES.map((c) => (
                <span key={c} className="chip">{c}: {FONTS.filter((f) => f.category === c).length}</span>
              ))}
            </div>
          </div>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 20, marginBottom: 12 }}>Ready templates: {TEMPLATES.length}</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {TEMPLATES.map((t) => <span key={t.name} className="chip">{t.name} · {t.mood}</span>)}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
