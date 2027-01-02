// AmrShop, designed and built by Dev MosabbiR

// Customer shop pages, marketplace style. Product cards, gallery and
// cart use light WebP photos only. The 3D preview lives in the design
// studio, reached from Personalize or View in 3D.
import { useEffect, useMemo, useState } from 'react'
import { allProducts, catalogueById } from '../features/products/registry'
import { store } from '../lib/storage/local-store'
import { taka, uid, type DesignElement, type ProductId } from '../lib/shared/types'
import { Empty, Qty, useStoreVersion } from '../components/ui/ui'
import type { Route } from '../components/shop/Header'
import { preloadStudio, preloadStudioProps } from '../features/design-editor/preload-studio'

const sample = (text: string, font: string, color = '#111111', size = 12): DesignElement[] => [
  { id: 's1', kind: 'text', text, fontFamily: `'${font}', serif`, size, x: 50, y: 46, rotation: 0, color },
  { id: 's2', kind: 'shape', shape: 'heart', size: size * 0.8, x: 50, y: 68, rotation: 0, color: '#111111' },
]
export const SAMPLES: Record<string, DesignElement[]> = {
  mug: sample('Good morning', 'Playfair Display'),
  bottle: [{ id: 's1', kind: 'text', text: 'YOUR\nNAME', fontFamily: "'Playfair Display', serif", size: 21, x: 50, y: 50, rotation: -90, color: '#ffffff' }],
  plate: sample('Ayesha & Rahim', 'Great Vibes', '#111111', 10),
  pen: [{ id: 's1', kind: 'text', text: 'AmrShop', fontFamily: "'Inter', sans-serif", size: 42, x: 50, y: 50, rotation: 90, color: '#ffffff' }],
}

export function ProductImage({ id, name, className, eager = false }: {
  id: ProductId; name: string; className?: string; eager?: boolean
}) {
  const p = catalogueById(id)
  return (
    <img
      className={className}
      src={p.image}
      alt={name}
      width={640}
      height={800}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

export function ProductCard({ id, go, tag }: { id: ProductId; go: (r: Route) => void; tag?: string }) {
  const p = catalogueById(id)
  return (
    <article className="product-card">
      <button className="product-photo" onClick={() => go({ page: 'product', id })} aria-label={`View ${p.name}`}>
        <ProductImage id={id} name={p.name} />
        <span className="product-badge">{tag ?? 'Personalise it'}</span>
      </button>
      <div className="product-card-body">
        <button className="product-name" onClick={() => go({ page: 'product', id })}>{p.name}</button>
        <p className="product-card-sub">{p.tagline}</p>
        <div className="product-card-price">
          <span className="price">{taka(p.price)}</span>
          <span className="product-card-meta">Ready in about {p.deliveryDays} days</span>
        </div>
        <div className="product-card-actions">
          <button className="btn primary" {...preloadStudioProps} onClick={() => go({ page: 'design', id })}>Personalise</button>
          <button className="btn ghost" onClick={() => go({ page: 'product', id })}>Details</button>
        </div>
      </div>
    </article>
  )
}

const OCCASIONS: Record<string, string[]> = {
  Birthday: ['mug', 'plate'],
  Wedding: ['plate', 'mug'],
  Office: ['pen', 'bottle', 'mug'],
  'For her': ['mug', 'plate'],
  'For him': ['bottle', 'pen'],
}

export function Products({ go, query = '' }: { go: (r: Route) => void; query?: string }) {
  const [type, setType] = useState(query)
  const [occasion, setOccasion] = useState('')
  const [maxPrice, setMaxPrice] = useState(1000)
  const [sort, setSort] = useState('featured')
  const list = useMemo(() => {
    let items = allProducts().filter((p) =>
      (!type || `${p.name} ${p.tagline}`.toLowerCase().includes(type.toLowerCase()))
      && p.price <= maxPrice
      && (!occasion || OCCASIONS[occasion].includes(p.id)))
    if (sort === 'low') items = [...items].sort((a, b) => a.price - b.price)
    if (sort === 'high') items = [...items].sort((a, b) => b.price - a.price)
    if (sort === 'name') items = [...items].sort((a, b) => a.name.localeCompare(b.name))
    return items
  }, [type, occasion, maxPrice, sort])
  const types: [string, string][] = [['', 'All products'], ['mug', 'Mugs'], ['bottle', 'Bottles'], ['plate', 'Plates'], ['pen', 'Pens']]
  return (
    <main className="wrap shop-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <button onClick={() => go({ page: 'home' })}>Home</button><span>/</span><span>Shop</span>
        {type ? <><span>/</span><span className="crumb-current">{type}</span></> : null}
      </nav>
      <div className="shop-head">
        <div>
          <h1>{type ? `${type[0].toUpperCase()}${type.slice(1)} gifts` : 'Personalised gifts'}</h1>
          <p className="muted">{list.length} product{list.length === 1 ? '' : 's'} ready for your photo, logo or words.</p>
        </div>
        <label className="sort-label">Sort
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
            <option value="featured">Featured</option>
            <option value="low">Price low to high</option>
            <option value="high">Price high to low</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <div className="shop-layout">
        <aside className="filter-panel" aria-label="Product filters">
          <h2>Filters</h2>
          <h3>Product type</h3>
          {types.map(([value, label]) => (
            <label key={label} className="filter-check">
              <input type="radio" name="type" checked={type === value} onChange={() => setType(value)} />
              {label}
            </label>
          ))}
          <h3>Occasion</h3>
          <label className="filter-check">
            <input type="radio" name="occasion" checked={!occasion} onChange={() => setOccasion('')} />
            All occasions
          </label>
          {Object.keys(OCCASIONS).map((o) => (
            <label key={o} className="filter-check">
              <input type="radio" name="occasion" checked={occasion === o} onChange={() => setOccasion(o)} />
              {o}
            </label>
          ))}
          <h3>Price up to {taka(maxPrice)}</h3>
          <input
            type="range" min={280} max={1000} step={10} value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Maximum price"
          />
          <button className="btn ghost small" onClick={() => { setType(''); setOccasion(''); setMaxPrice(1000) }}>
            Clear filters
          </button>
        </aside>
        <section>
          <div className="grid shop-grid">
            {list.map((p) => <ProductCard key={p.id} id={p.id} go={go} />)}
          </div>
          {!list.length && (
            <Empty title="No product matches" hint="Try a different type, occasion or price."
              action={<button className="btn primary" onClick={() => { setType(''); setOccasion(''); setMaxPrice(1000) }}>Show everything</button>} />
          )}
        </section>
      </div>
    </main>
  )
}

export function ProductDetail({ id, go }: { id: ProductId; go: (r: Route) => void }) {
  const p = catalogueById(id)
  const [color, setColor] = useState(p.colors[0].hex)
  const [colorName, setColorName] = useState(p.colors[0].name)
  const [qty, setQty] = useState(1)
  const [shot, setShot] = useState(0)
  const shots = ['Full view', 'Close view', 'Print area']
  const related = allProducts().filter((x) => x.id !== id).slice(0, 4)
  useEffect(() => { preloadStudio() }, [])
  return (
    <main className="wrap detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <button onClick={() => go({ page: 'home' })}>Home</button><span>/</span>
        <button onClick={() => go({ page: 'products' })}>Shop</button><span>/</span>
        <span className="crumb-current">{p.name}</span>
      </nav>
      <div className="detail-layout">
        <div className="gallery">
          <div className="gallery-main">
            <img
              src={p.image} alt={p.name} width={900} height={1125} decoding="async"
              className={`gallery-img shot-${shot}`}
            />
            <span className="product-badge">{shots[shot]}</span>
          </div>
          <div className="gallery-thumbs">
            {shots.map((label, i) => (
              <button key={label} className={shot === i ? 'on' : ''} onClick={() => setShot(i)} aria-label={label}>
                <span className="gallery-thumb-img">
                  <img src={p.image} alt="" width={160} height={200} loading="lazy" decoding="async" className={`shot-${i}`} />
                </span>
                <span className="gallery-thumb-caption">{label}</span>
              </button>
            ))}
          </div>
          <button className="btn ghost gallery-3d" {...preloadStudioProps} onClick={() => go({ page: 'design', id })}>
            View in 3D preview
          </button>
          <p className="muted gallery-note">
            The studio preview turns in full 360 degrees with zoom, so you can check every side before ordering.
          </p>
        </div>
        <div className="detail-info">
          <p className="eyebrow">{p.tagline}</p>
          <h1>{p.name}</h1>
          <div className="detail-price">
            <span className="price">{taka(p.price)}</span>
            <span className="muted">per product · cash on delivery available</span>
          </div>
          <p className="detail-desc">{p.description}</p>
          <div className="detail-option">
            <label>Colour · {colorName}</label>
            <div className="swatch-row">
              {p.colors.map((c) => (
                <button
                  key={c.hex} title={c.name} aria-label={c.name}
                  onClick={() => { setColor(c.hex); setColorName(c.name) }}
                  className={color === c.hex ? 'swatch on' : 'swatch'}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </div>
          <div className="detail-option">
            <label>Quantity</label>
            <Qty value={qty} onChange={setQty} />
          </div>
          <div className="detail-actions">
            <button className="btn primary big" {...preloadStudioProps} onClick={() => go({ page: 'design', id })}>
              Personalise this {p.name.split(' ').pop()?.toLowerCase()}
            </button>
            <button className="btn ghost big" {...preloadStudioProps} onClick={() => go({ page: 'design', id, blank: true })}>
              Start blank
            </button>
          </div>
          <ul className="detail-points">
            <li><strong>Print size</strong><span>{p.printSize}</span></li>
            <li><strong>Ready in</strong><span>about {p.deliveryDays} days, then courier delivery</span></li>
            <li><strong>Delivery</strong><span>across Bangladesh, charge confirmed with your order</span></li>
            <li><strong>Payment</strong><span>bKash, Nagad or cash on delivery</span></li>
          </ul>
          <div className="detail-accordions">
            <details open>
              <summary>How personalising works</summary>
              <p>Tap Personalise, add your photo, logo or words, remove a photo background in one tap, then turn the product in the 3D preview and download a free PNG or JPEG.</p>
            </details>
            <details>
              <summary>Print quality check</summary>
              <p>We check every design by hand before printing. If a photo is too small or blurry for a clean print, we tell you before we print.</p>
            </details>
            <details>
              <summary>Delivery and tracking</summary>
              <p>Follow design checking, printing, packing and courier steps from your account, with the expected delivery date.</p>
            </details>
          </div>
        </div>
      </div>
      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">You may also like</p><h2>More to personalise</h2></div>
          <button className="btn ghost" onClick={() => go({ page: 'products' })}>Shop all</button>
        </div>
        <div className="grid shelf-grid">
          {related.map((x) => <ProductCard key={x.id} id={x.id} go={go} />)}
        </div>
      </section>
    </main>
  )
}

export function Cart({ go }: { go: (r: Route) => void }) {
  useStoreVersion()
  const items = store.cart()
  const total = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  if (!items.length) return (
    <main className="wrap page-top">
      <Empty title="Your cart is empty" hint="Design something you love and it will wait for you here."
        action={<button className="btn primary" onClick={() => go({ page: 'products' })}>Browse products</button>} />
    </main>
  )
  return (
    <main className="wrap page-top">
      <h1 className="page-title">Your cart</h1>
      <div className="cart-list">
        {items.map((item) => (
          <div key={item.id} className="card cart-item">
            <ProductImage id={item.productId} name={item.productName} className="cart-thumb" />
            <div>
              <h3>{item.productName}</h3>
              <p className="muted">Your custom design · {taka(item.unitPrice)} each</p>
              <Qty value={item.quantity} onChange={(n) =>
                store.setCart(items.map((i) => i.id === item.id ? { ...i, quantity: n } : i))} />
            </div>
            <div className="cart-item-side">
              <div className="price">{taka(item.unitPrice * item.quantity)}</div>
              <button className="chip" onClick={() => store.setCart(items.filter((i) => i.id !== item.id))}>Remove</button>
            </div>
          </div>
        ))}
      </div>
      <div className="card cart-total">
        <div>
          <span className="muted">Total</span>
          <div className="price big-price">{taka(total)}</div>
          <span className="muted small-text">Delivery charge is confirmed with your order.</span>
        </div>
        <button className="btn primary big" onClick={() => go({ page: 'checkout' })}>Go to checkout</button>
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
    <main className="wrap page-top">
      <Empty title="Nothing to check out" hint="Add a designed product to your cart first."
        action={<button className="btn primary" onClick={() => go({ page: 'products' })}>Browse products</button>} />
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
    <div className="form-field">
      <label>{label}</label>
      <input value={form[key]} placeholder={ph} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </div>
  )
  return (
    <main className="wrap page-top checkout-layout">
      <section className="card form-card">
        <h1>Checkout</h1>
        {field('Your name', 'name', 'Full name')}
        {field('Phone number', 'phone', '01XXXXXXXXX')}
        {field('Delivery address', 'address', 'House, road, area, district')}
        <label className="form-label">Payment</label>
        <div className="chip-row">
          {(['bKash', 'Nagad', 'Cash on delivery'] as const).map((p) => (
            <button key={p} className={form.payment === p ? 'chip on' : 'chip'}
              onClick={() => setForm({ ...form, payment: p })}>{p}</button>
          ))}
        </div>
        <p className="muted form-note">
          {form.payment === 'Cash on delivery'
            ? 'Pay in cash when the courier hands you the product.'
            : `We will confirm your ${form.payment} payment details by phone after the order.`}
        </p>
        {error && <p className="form-error">{error}</p>}
        <button className="btn primary big full-btn" onClick={place}>
          Place order · {taka(total)}
        </button>
      </section>
      <section className="card form-card">
        <h3 className="summary-title">Order summary</h3>
        {items.map((i) => (
          <div key={i.id} className="summary-row">
            <span>{i.productName} × {i.quantity}</span><strong>{taka(i.unitPrice * i.quantity)}</strong>
          </div>
        ))}
        <div className="summary-row summary-total">
          <span>Total</span><strong>{taka(total)}</strong>
        </div>
        <p className="muted form-note">
          Estimated delivery in about 6 days. Follow printing and courier steps from your account.
        </p>
      </section>
    </main>
  )
}

export function Confirmation({ orderId, go }: { orderId: string; go: (r: Route) => void }) {
  const order = store.orders().find((o) => o.id === orderId)
  return (
    <main className="wrap page-top confirm-wrap">
      <div className="card confirm-card">
        <div className="confirm-tick">✓</div>
        <h1>Order received</h1>
        <p className="muted confirm-text">
          Thank you{order ? `, ${order.customerName.split(' ')[0]}` : ''}. Your order
          <strong> {orderId} </strong>
          is with us. We will check your design, print it with care and send it by courier.
          {order && <> Estimated delivery by <strong>
            {new Date(order.estimatedDelivery).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </strong>.</>}
        </p>
        <div className="hero-ctas center-row">
          <button className="btn primary" onClick={() => go({ page: 'account', tab: 'tracking' })}>Track my order</button>
          <button className="btn ghost" onClick={() => go({ page: 'products' })}>Design another</button>
        </div>
      </div>
    </main>
  )
}
export { uid }
