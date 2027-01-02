// AmrShop, designed and built by Dev MosabbiR

// Customer shop header and footer. User side only: shop, studio,
// tracking, account and cart. The footer carries the AmrShop name only.
import { useState } from 'react'
import { cartCount, useStoreVersion } from '../ui/ui'

export type Route =
  | { page: 'home' } | { page: 'products'; query?: string }
  | { page: 'product'; id: string }
  | { page: 'design'; id: string; designId?: string; blank?: boolean }
  | { page: 'cart' } | { page: 'checkout' } | { page: 'account'; tab?: string }
  | { page: 'admin' } | { page: 'confirmation'; orderId: string }

export function Header({ go, route }: { go: (r: Route) => void; route: Route }) {
  useStoreVersion()
  const [query, setQuery] = useState('')
  const count = cartCount()
  const link = (label: string, r: Route, active: boolean) => (
    <button key={label} onClick={() => go(r)} className={active ? 'nav-link on' : 'nav-link'}>
      {label}
    </button>
  )
  return (
    <>
      <div className="announce-bar">
        <span>Custom print, checked by hand before printing</span>
        <span className="announce-dot" aria-hidden="true">·</span>
        <span>Cash on delivery across Bangladesh</span>
      </div>
      <header className="site-header">
        <div className="wrap header-row">
          <button className="logo" onClick={() => go({ page: 'home' })} aria-label="AmrShop home">
            <span className="logo-mark">A</span>
            <span className="logo-word">Amr<em>Shop</em></span>
          </button>
          <form
            className="site-search"
            onSubmit={(e) => { e.preventDefault(); go({ page: 'products', query: query.trim() }) }}
          >
            <span aria-hidden="true" className="search-icon">⌕</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search mug, bottle, plate, pen"
              aria-label="Search products"
            />
            <button type="submit">Search</button>
          </form>
          <nav className="site-nav" aria-label="Shop">
            {link('Shop', { page: 'products' }, route.page === 'products' || route.page === 'product')}
            {link('Design studio', { page: 'design', id: 'mug' }, route.page === 'design')}
            {link('Track order', { page: 'account', tab: 'tracking' }, route.page === 'account')}
            {link('My account', { page: 'account' }, route.page === 'account')}
            <button className="btn coral small cart-btn" onClick={() => go({ page: 'cart' })}>
              Cart{count ? <span className="cart-count">{count}</span> : null}
            </button>
          </nav>
        </div>
      </header>
    </>
  )
}

export function Footer({ go }: { go: (r: Route) => void }) {
  const col = (title: string, items: [string, Route][]) => (
    <div>
      <h4 className="footer-title">{title}</h4>
      {items.map(([label, r]) => (
        <button key={label} className="footer-link" onClick={() => go(r)}>{label}</button>
      ))}
    </div>
  )
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <div className="logo-word footer-logo">Amr<em>Shop</em></div>
          <p className="footer-text">
            A custom print shop for mugs, bottles, plates and pens.
            Design yours, see it in true 3D, and we print and courier it to your door.
          </p>
          <div className="pay-row" aria-label="Payment methods">
            <span>bKash</span><span>Nagad</span><span>Cash on delivery</span>
          </div>
        </div>
        {col('Shop', [
          ['Ceramic Mug', { page: 'product', id: 'mug' }],
          ['Steel Bottle', { page: 'product', id: 'bottle' }],
          ['Ceramic Plate', { page: 'product', id: 'plate' }],
          ['Metal Pen', { page: 'product', id: 'pen' }],
          ['All products', { page: 'products' }],
        ])}
        {col('Design', [
          ['Open design studio', { page: 'design', id: 'mug' }],
          ['Start with a blank mug', { page: 'design', id: 'mug', blank: true }],
          ['My saved designs', { page: 'account', tab: 'designs' }],
        ])}
        {col('Your orders', [
          ['Track my order', { page: 'account', tab: 'tracking' }],
          ['My orders', { page: 'account', tab: 'orders' }],
          ['My cart', { page: 'cart' }],
          ['Checkout', { page: 'checkout' }],
        ])}
        <div>
          <h4 className="footer-title">Print promise</h4>
          <p className="footer-text">
            Every design is checked by hand before printing. If your photo is too small
            or blurry for a clean print, we tell you before we print.
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="wrap footer-bottom-row">
          <span>© 2027 AmrShop. All rights reserved.</span>
          <span>Design it. See it. Own it.</span>
        </div>
      </div>
    </footer>
  )
}

// Sticky shop bar for phones, like a real store app: shop, design,
// cart and tracking always one thumb tap away. Hidden on desktop in
// theme.css, shown only by responsive/mobile.css.
export function MobileBottomBar({ go, route }: { go: (r: Route) => void; route: Route }) {
  useStoreVersion()
  const count = cartCount()
  const item = (label: string, icon: string, r: Route, active: boolean) => (
    <button key={label} onClick={() => go(r)} className={active ? 'bottom-bar-item on' : 'bottom-bar-item'}>
      <span aria-hidden="true">{icon}</span>{label}
    </button>
  )
  return (
    <nav className="mobile-bottom-bar" aria-label="Shop quick actions">
      {item('Shop', '▦', { page: 'products' }, route.page === 'products' || route.page === 'product')}
      {item('Design', '✎', { page: 'design', id: 'mug' }, route.page === 'design')}
      <button onClick={() => go({ page: 'cart' })} className={route.page === 'cart' ? 'bottom-bar-item on' : 'bottom-bar-item'}>
        <span aria-hidden="true">🛒</span>Cart{count ? <em className="cart-count">{count}</em> : null}
      </button>
      {item('Track', '◎', { page: 'account', tab: 'tracking' }, route.page === 'account')}
    </nav>
  )
}
