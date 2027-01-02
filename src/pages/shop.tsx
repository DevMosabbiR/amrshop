// AmrShop, designed and built by Dev MosabbiR

// Customer shop pages: home, product list, product detail, cart, checkout.
import { useState } from 'react'
import { allProducts, catalogueById } from '../features/products/registry'
import MockupCanvas from '../features/mockup-3d/MockupCanvas'
import LazyProduct3D from '../features/mockup-3d/LazyProduct3D'
import CardProduct3D from '../features/mockup-3d/CardProduct3D'
import { store } from '../lib/storage/local-store'
import { taka, uid, type DesignElement, type ProductId } from '../lib/shared/types'
import { Empty, Qty, useStoreVersion } from '../components/ui/ui'
import type { Route } from '../components/shop/Header'

const sample = (text: string, font: string, color = '#23201d', size = 12): DesignElement[] => [
  { id: 's1', kind: 'text', text, fontFamily: `'${font}', serif`, size, x: 50, y: 46, rotation: 0, color },
  { id: 's2', kind: 'shape', shape: 'heart', size: size * 0.8, x: 50, y: 68, rotation: 0, color: '#ff6a3d' },
]
export const SAMPLES: Record<string, DesignElement[]> = {
  mug: sample('Good morning', 'Playfair Display'),
  bottle: [{ id: 's1', kind: 'text', text: 'YOUR\nNAME', fontFamily: "'Playfair Display', serif", size: 21, x: 50, y: 50, rotation: -90, color: '#ffffff' }],
  plate: sample('Ayesha & Rahim', 'Great Vibes', '#23201d', 10),
  pen: [{ id: 's1', kind: 'text', text: 'AmrShop', fontFamily: "'Inter', sans-serif", size: 42, x: 50, y: 50, rotation: 90, color: '#ffffff' }],
}

const BUILT_IN_3D = ['mug', 'bottle', 'plate', 'pen']

export function ProductCard({ id, go }: { id: ProductId; go: (r: Route) => void }) {
  const p = catalogueById(id)
  const [angle, setAngle] = useState(0)
  const is3D = BUILT_IN_3D.includes(id)
  return (
    <article className="card shelf-card product-card">
      {is3D ? (
        <CardProduct3D productId={id} color={p.colors[0].hex} name={p.name}
          elements={SAMPLES[id] ?? sample('Your design', 'Playfair Display')} />
      ) : (
        <div style={{ overflow: 'hidden' }}>
          <MockupCanvas productId={id} color={p.colors[0].hex} elements={SAMPLES[id] ?? sample('Your design', 'Playfair Display')} angle={angle} onAngle={setAngle} />
        </div>
      )}
      <div className="product-card-body">
        <div className="product-tags">
          <span className="tag tag-coral">Custom print</span>
          <span className="tag">{is3D ? 'True 3D preview' : 'Photo preview'}</span>
        </div>
        <div className="product-card-head">
          <h3>{p.name}</h3>
          <span className="price">{taka(p.price)}</span>
        </div>
        <p className="product-card-sub">{p.tagline}. {is3D ? 'Hold it and turn it in 3D.' : 'Drag it to spin the product.'}</p>
        <p className="product-card-meta">Ready in about {p.deliveryDays} days · Cash on delivery</p>
        <div className="product-card-actions">
          <button className="btn coral" onClick={() => go({ page: 'design', id })}>Design yours</button>
          <button className="btn ghost" onClick={() => go({ page: 'product', id })}>Details</button>
        </div>
      </div>
    </article>
  )
}

export function Products({ go, query = '' }: { go: (r: Route) => void; query?: string }) {
  const list = allProducts().filter((p) => !query || `${p.name} ${p.tagline}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <main className="wrap" style={{ paddingTop: 44 }}>
      <p className="eyebrow">Shop</p>
      <h1 style={{ fontSize: 'clamp(34px,5vw,54px)', margin: '10px 0 8px' }}>Every product, ready for your design</h1>
      <p className="muted" style={{ lineHeight: 1.7, maxWidth: 620 }}>Every product below is live 3D. Hold one and turn it in your hand before you even start designing.</p>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', marginTop: 30 }}>
        {list.map((p) => <ProductCard key={p.id} id={p.id} go={go} />)}
      </div>
      {!list.length && <p className="muted" style={{ marginTop: 24 }}>No product matches “{query}”. Try mug, bottle, plate or pen.</p>}
    </main>
  )
}

export function ProductDetail({ id, go }: { id: ProductId; go: (r: Route) => void }) {
  const p = catalogueById(id)
  const [angle, setAngle] = useState(0)
  const [color, setColor] = useState(p.colors[0].hex)
  const [qty, setQty] = useState(1)
  return (
    <main className="wrap" style={{ paddingTop: 44, display: 'grid', gap: 34, gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', alignItems: 'start' }}>
      <div className="press-stage">
        <span className="press-mark press-mark-tl">+</span>
        <span className="press-mark press-mark-tr">+</span>
        {['mug', 'bottle', 'plate', 'pen'].includes(id) ? (
          <LazyProduct3D productId={id} color={color} elements={SAMPLES[id] ?? sample('Your design', 'Playfair Display')} height={560} />
        ) : (
          <MockupCanvas productId={id} color={color} elements={SAMPLES[id] ?? sample('Your design', 'Playfair Display')} angle={angle} onAngle={setAngle} />
        )}
        <p className="muted" style={{ textAlign: 'center', fontSize: 14, margin: '0 0 14px', position: 'relative', zIndex: 2 }}>
          Hold the product and move it. The whole product turns, glossy like a render.
        </p>
      </div>
      <div>
        <p className="eyebrow">{p.tagline}</p>
        <h1 style={{ fontSize: 'clamp(34px,5vw,52px)', margin: '10px 0' }}>{p.name}</h1>
        <div className="price" style={{ fontSize: 30 }}>{taka(p.price)}</div>
        <p className="muted" style={{ lineHeight: 1.75, fontSize: 17 }}>{p.description}</p>
        <label style={{ marginTop: 20 }}>Color</label>
        <div style={{ display: 'flex', gap: 10 }}>
          {p.colors.map((c) => (
            <button key={c.hex} title={c.name} onClick={() => setColor(c.hex)}
              style={{ width: 40, height: 40, borderRadius: '50%', background: c.hex, border: color === c.hex ? '3px solid var(--coral)' : '1.5px solid var(--line)' }} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', marginTop: 26 }}>
          <Qty value={qty} onChange={setQty} />
          <button className="btn coral" onClick={() => go({ page: 'design', id })}>Design with the sample</button>
          <button className="btn ghost" onClick={() => go({ page: 'design', id, blank: true })}>Start blank</button>
        </div>
        <div className="card" style={{ padding: 20, marginTop: 28, lineHeight: 1.8 }}>
          <div><strong>Print size:</strong> {p.printSize}</div>
          <div><strong>Ready in:</strong> about {p.deliveryDays} days, then courier delivery</div>
          <div><strong>Preview:</strong> free PNG and JPEG download in the studio</div>
          <div><strong>Demo design:</strong> fully editable. Type your words and the demo words are replaced.</div>
          <div><strong>Payment:</strong> bKash, Nagad or cash on delivery</div>
        </div>
      </div>
    </main>
  )
}

export function Cart({ go }: { go: (r: Route) => void }) {
  useStoreVersion()
  const items = store.cart()
  const total = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  if (!items.length) return (
    <main className="wrap" style={{ paddingTop: 50 }}>
      <Empty title="Your cart is empty" hint="Design something you love and it will wait for you here."
        action={<button className="btn coral" onClick={() => go({ page: 'products' })}>Browse products</button>} />
    </main>
  )
  return (
    <main className="wrap" style={{ paddingTop: 44 }}>
      <h1 style={{ fontSize: 42, marginBottom: 24 }}>Your cart</h1>
      <div style={{ display: 'grid', gap: 16 }}>
        {items.map((item) => (
          <div key={item.id} className="card" style={{ padding: 18, display: 'grid', gap: 16, gridTemplateColumns: '130px 1fr auto', alignItems: 'center' }}>
            <div style={{ background: 'var(--cream)', borderRadius: 14, padding: 6 }}>
              <MockupCanvas productId={item.productId} color={item.productColor} elements={item.elements} angle={0} onAngle={() => {}} />
            </div>
            <div>
              <h3 style={{ fontSize: 19 }}>{item.productName}</h3>
              <p className="muted" style={{ margin: '6px 0 12px' }}>Your custom design · {taka(item.unitPrice)} each</p>
              <Qty value={item.quantity} onChange={(n) =>
                store.setCart(items.map((i) => i.id === item.id ? { ...i, quantity: n } : i))} />
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="price">{taka(item.unitPrice * item.quantity)}</div>
              <button className="chip" style={{ marginTop: 12 }}
                onClick={() => store.setCart(items.filter((i) => i.id !== item.id))}>Remove</button>
            </div>
          </div>
        ))}
      </div>
      <div className="card" style={{ padding: 24, marginTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div><span className="muted">Total</span><div className="price" style={{ fontSize: 28 }}>{taka(total)}</div>
        <span className="muted" style={{ fontSize: 13 }}>Delivery charge is confirmed with your order.</span></div>
        <button className="btn coral" onClick={() => go({ page: 'checkout' })}>Go to checkout</button>
      </div>
    </main>
  )
}

export function Checkout({ go }: { go: (r: Route) => void }) {
  useStoreVersion()
  const items = store.cart()
  const [form, setForm] = useState({ name: '', phone: '', address: '', payment: 'Cash on delivery' as 'bKash' | 'Nagad' | 'Cash on delivery' })
  const [error, setError] = useState('')
  const total = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  if (!items.length) return (
    <main className="wrap" style={{ paddingTop: 50 }}>
      <Empty title="Nothing to check out" hint="Add a designed product to your cart first."
        action={<button className="btn coral" onClick={() => go({ page: 'products' })}>Browse products</button>} />
    </main>
  )
  const place = () => {
    if (!form.name.trim() || form.phone.replace(/\D/g, '').length < 10 || !form.address.trim()) {
      setError('Please give your name, a valid phone number and your full address.')
      return
    }
    const id = 'AMR' + Math.random().toString(36).slice(2, 8).toUpperCase()
    const eta = new Date(Date.now() + 6 * 86400000)
    store.setOrders([{
      id, customerName: form.name, phone: form.phone, address: form.address,
      payment: form.payment, items, total, status: 'received',
      createdAt: new Date().toISOString(), estimatedDelivery: eta.toISOString(),
    }, ...store.orders()])
    store.setCart([])
    go({ page: 'confirmation', orderId: id })
  }
  const field = (label: string, key: 'name' | 'phone' | 'address', ph: string) => (
    <div style={{ marginTop: 16 }}>
      <label>{label}</label>
      <input value={form[key]} placeholder={ph} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </div>
  )
  return (
    <main className="wrap" style={{ paddingTop: 44, display: 'grid', gap: 26, gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', alignItems: 'start' }}>
      <section className="card" style={{ padding: 28 }}>
        <h1 style={{ fontSize: 34 }}>Checkout</h1>
        {field('Your name', 'name', 'Full name')}
        {field('Phone number', 'phone', '01XXXXXXXXX')}
        {field('Delivery address', 'address', 'House, road, area, district')}
        <label style={{ marginTop: 20 }}>Payment</label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(['bKash', 'Nagad', 'Cash on delivery'] as const).map((p) => (
            <button key={p} className={form.payment === p ? 'chip on' : 'chip'}
              onClick={() => setForm({ ...form, payment: p })}>{p}</button>
          ))}
        </div>
        <p className="muted" style={{ lineHeight: 1.65, fontSize: 14 }}>
          {form.payment === 'Cash on delivery'
            ? 'Pay in cash when the courier hands you the product.'
            : `We will confirm your ${form.payment} payment details by phone after the order.`}
        </p>
        {error && <p style={{ color: '#b3261e', fontWeight: 600 }}>{error}</p>}
        <button className="btn coral" style={{ marginTop: 14, width: '100%', justifyContent: 'center' }} onClick={place}>
          Place order · {taka(total)}
        </button>
      </section>
      <section className="card" style={{ padding: 28 }}>
        <h3 style={{ fontSize: 20, marginBottom: 14 }}>Order summary</h3>
        {items.map((i) => (
          <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
            <span>{i.productName} × {i.quantity}</span><strong>{taka(i.unitPrice * i.quantity)}</strong>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 16, fontSize: 18 }}>
          <span>Total</span><strong>{taka(total)}</strong>
        </div>
        <p className="muted" style={{ lineHeight: 1.65, fontSize: 14 }}>
          Estimated delivery in about 6 days. You can follow printing and courier steps from your account.
        </p>
      </section>
    </main>
  )
}

export function Confirmation({ orderId, go }: { orderId: string; go: (r: Route) => void }) {
  const order = store.orders().find((o) => o.id === orderId)
  return (
    <main className="wrap" style={{ paddingTop: 60, maxWidth: 760 }}>
      <div className="card" style={{ padding: 'clamp(28px,5vw,52px)', textAlign: 'center' }}>
        <div style={{ width: 72, height: 72, margin: '0 auto 20px', borderRadius: '50%', background: 'var(--cream)', display: 'grid', placeItems: 'center', fontSize: 34, color: 'var(--coral-dark)' }}>✓</div>
        <h1 style={{ fontSize: 36 }}>Order received</h1>
        <p className="muted" style={{ lineHeight: 1.75, fontSize: 17 }}>
          Thank you{order ? `, ${order.customerName.split(' ')[0]}` : ''}. Your order
          <strong style={{ color: 'var(--ink)' }}> {orderId} </strong>
          is with us. We will check your design, print it with care and send it by courier.
          {order && <> Estimated delivery by <strong style={{ color: 'var(--ink)' }}>
            {new Date(order.estimatedDelivery).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </strong>.</>}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 22 }}>
          <button className="btn coral" onClick={() => go({ page: 'account', tab: 'tracking' })}>Track my order</button>
          <button className="btn ghost" onClick={() => go({ page: 'products' })}>Design another</button>
        </div>
      </div>
    </main>
  )
}
export { uid }
