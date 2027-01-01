// AmrShop, designed and built by Dev MosabbiR

// Shop header and footer. The footer carries the AmrShop name only.
import { cartCount, useStoreVersion } from '../ui/ui'

export type Route =
  | { page: 'home' } | { page: 'products' }
  | { page: 'product'; id: string } | { page: 'design'; id: string; designId?: string }
  | { page: 'cart' } | { page: 'checkout' } | { page: 'account'; tab?: string }
  | { page: 'admin' } | { page: 'confirmation'; orderId: string }

export function Header({ go, route }: { go: (r: Route) => void; route: Route }) {
  useStoreVersion()
  const link = (label: string, r: Route, active: boolean) => (
    <button key={label} onClick={() => go(r)}
      style={{ background: 'none', border: 0, fontWeight: active ? 800 : 500, color: active ? 'var(--coral-dark)' : 'var(--ink)', padding: '8px 10px', fontSize: 15 }}>
      {label}
    </button>
  )
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 40, background: 'rgba(255,250,242,.92)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--line)' }}>
      <div className="wrap" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 68 }}>
        <button onClick={() => go({ page: 'home' })} style={{ background: 'none', border: 0, display: 'flex', alignItems: 'center', gap: 10, marginRight: 'auto', padding: 0 }}>
          <span style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--coral)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'Sora', fontWeight: 800, fontSize: 20 }}>A</span>
          <span style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 22, letterSpacing: '-.02em' }}>Amr<span style={{ color: 'var(--coral-dark)' }}>Shop</span></span>
        </button>
        <nav style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {link('Shop', { page: 'products' }, route.page === 'products' || route.page === 'product')}
          {link('My account', { page: 'account' }, route.page === 'account')}
          {link('Admin', { page: 'admin' }, route.page === 'admin')}
          <button className="btn coral small" onClick={() => go({ page: 'cart' })}>
            Cart{cartCount() ? ` (${cartCount()})` : ''}
          </button>
        </nav>
      </div>
    </header>
  )
}

export function Footer({ go }: { go: (r: Route) => void }) {
  return (
    <footer style={{ background: '#23201d', color: '#f3e9da', marginTop: 90 }}>
      <div className="wrap" style={{ padding: '56px 22px 34px', display: 'grid', gap: 34, gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))' }}>
        <div>
          <div style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 26 }}>Amr<span style={{ color: 'var(--coral)' }}>Shop</span></div>
          <p style={{ color: '#cbbca6', lineHeight: 1.65, maxWidth: 300 }}>
            Design your own pen, mug, bottle and plate. See it in 360 degrees before it is printed for you.
          </p>
        </div>
        <div>
          <strong>Shop</strong>
          {['Ceramic Mug', 'Steel Bottle', 'Ceramic Plate', 'Metal Pen'].map((n) => (
            <div key={n} style={{ marginTop: 10 }}>
              <button onClick={() => go({ page: 'products' })} style={{ background: 'none', border: 0, color: '#cbbca6', padding: 0 }}>{n}</button>
            </div>
          ))}
        </div>
        <div>
          <strong>Your orders</strong>
          {([['My designs', 'designs'], ['My orders', 'orders'], ['Track order', 'tracking']] as const).map(([n, tab]) => (
            <div key={tab} style={{ marginTop: 10 }}>
              <button onClick={() => go({ page: 'account', tab })} style={{ background: 'none', border: 0, color: '#cbbca6', padding: 0 }}>{n}</button>
            </div>
          ))}
        </div>
        <div>
          <strong>Payment and delivery</strong>
          <p style={{ color: '#cbbca6', lineHeight: 1.65 }}>bKash, Nagad and cash on delivery. Printed with care and sent by courier across Bangladesh.</p>
        </div>
      </div>
      <div style={{ borderTop: '1px solid #3a352f' }}>
        <div className="wrap" style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, color: '#a8977f', fontSize: 14 }}>
          <span>© 2027 AmrShop. All rights reserved.</span>
          <span>Design it. See it. Own it.</span>
        </div>
      </div>
    </footer>
  )
}
