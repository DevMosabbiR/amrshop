// AmrShop, designed and built by Dev MosabbiR

// Customer shop header and footer, marketplace style: thin utility
// bar, logo, large search with category, account and cart, then a
// category nav row. User side only, no admin entry anywhere.
import { useState } from 'react'
import { cartCount, useStoreVersion } from '../ui/ui'

export type Route =
  | { page: 'home' } | { page: 'products'; query?: string }
  | { page: 'product'; id: string }
  | { page: 'design'; id: string; designId?: string; blank?: boolean }
  | { page: 'cart' } | { page: 'checkout' } | { page: 'account'; tab?: string }
  | { page: 'admin' } | { page: 'confirmation'; orderId: string }


// Plain black cart icon drawn as lines, so it never renders as a
// pale blue emoji on any device.
function CartIcon() {
  return (
    <svg className="cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="20" r="1.6" />
      <circle cx="17" cy="20" r="1.6" />
      <path d="M3 3h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 7H6" />
    </svg>
  )
}

const CATEGORIES: [string, Route][] = [
  ['Mugs', { page: 'products', query: 'mug' }],
  ['Bottles', { page: 'products', query: 'bottle' }],
  ['Plates', { page: 'products', query: 'plate' }],
  ['Pens', { page: 'products', query: 'pen' }],
  ['Gifts', { page: 'products' }],
  ['Corporate', { page: 'product', id: 'pen' }],
  ['Templates', { page: 'design', id: 'mug' }],
  ['Design your own', { page: 'design', id: 'mug', blank: true }],
]

export function Header({ go, route }: { go: (r: Route) => void; route: Route }) {
  useStoreVersion()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const count = cartCount()
  const search = (e: React.FormEvent) => {
    e.preventDefault()
    go({ page: 'products', query: query.trim() || category })
  }
  return (
    <>
      <div className="utility-bar">
        <div className="wrap utility-row">
          <span>Cash on delivery across Bangladesh</span>
          <span className="utility-links">
            <button onClick={() => go({ page: 'account', tab: 'tracking' })}>Track order</button>
            <button onClick={() => go({ page: 'products' })}>Sell your design</button>
            <button onClick={() => go({ page: 'account' })}>Help</button>
          </span>
        </div>
      </div>
      <header className="site-header">
        <div className="wrap header-row">
          <button className="logo" onClick={() => go({ page: 'home' })} aria-label="AmrShop home">
            Amr<span>Shop</span>
          </button>
          <form className="site-search" onSubmit={search} role="search">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Search category"
              className="search-category"
            >
              <option value="">All products</option>
              <option value="mug">Mugs</option>
              <option value="bottle">Bottles</option>
              <option value="plate">Plates</option>
              <option value="pen">Pens</option>
            </select>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for mugs, bottles, gifts and more"
              aria-label="Search products"
            />
            <button type="submit" aria-label="Search">⌕</button>
          </form>
          <nav className="header-actions" aria-label="Account and cart">
            <button className="header-action" onClick={() => go({ page: 'account' })}>
              <span aria-hidden="true">◎</span>Account
            </button>
            <button className="header-action" onClick={() => go({ page: 'account', tab: 'designs' })}>
              <span aria-hidden="true">♡</span>Saved
            </button>
            <button className="header-action" onClick={() => go({ page: 'cart' })}>
              <CartIcon />Cart
              {count ? <em className="cart-count">{count}</em> : null}
            </button>
          </nav>
        </div>
        <nav className="category-nav" aria-label="Product categories">
          <div className="wrap category-nav-row">
            {CATEGORIES.map(([label, r]) => (
              <button
                key={label}
                className={route.page === 'products' && route.query && label.toLowerCase().startsWith(route.query) ? 'on' : ''}
                onClick={() => go(r)}
              >
                {label}
              </button>
            ))}
          </div>
        </nav>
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
          <div className="logo footer-logo">Amr<span>Shop</span></div>
          <p className="footer-text">
            Personalised mugs, bottles, plates and pens, designed by you
            and printed with care in Bangladesh.
          </p>
          <div className="pay-row" aria-label="Payment methods">
            <span>bKash</span><span>Nagad</span><span>Cash on delivery</span>
          </div>
        </div>
        {col('Shop', [
          ['Mugs', { page: 'products', query: 'mug' }],
          ['Bottles', { page: 'products', query: 'bottle' }],
          ['Plates', { page: 'products', query: 'plate' }],
          ['Pens', { page: 'products', query: 'pen' }],
          ['All products', { page: 'products' }],
        ])}
        {col('Create', [
          ['Design your own', { page: 'design', id: 'mug', blank: true }],
          ['Start from a template', { page: 'design', id: 'mug' }],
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
            Every design is checked by hand before printing. If your photo
            is too small for a clean print, we tell you before we print.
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

// Sticky shop bar for phones. Hidden on desktop in theme.css,
// shown only by responsive/mobile.css.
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
      {item('Home', '⌂', { page: 'home' }, route.page === 'home')}
      {item('Shop', '▦', { page: 'products' }, route.page === 'products' || route.page === 'product')}
      {item('Design', '✎', { page: 'design', id: 'mug' }, route.page === 'design')}
      <button onClick={() => go({ page: 'cart' })} className={route.page === 'cart' ? 'bottom-bar-item on' : 'bottom-bar-item'}>
        <CartIcon />Cart{count ? <em className="cart-count">{count}</em> : null}
      </button>
      {item('Account', '◎', { page: 'account' }, route.page === 'account')}
    </nav>
  )
}
