// AmrShop, designed and built by Dev MosabbiR

// AmrShop app shell. Simple state routing for v1; every page lives in
// its own folder and customer and admin stay strictly separated.
import { Suspense, lazy, useEffect, useState } from 'react'
import { Header, Footer, MobileBottomBar, type Route } from './components/shop/Header'
import { Products, ProductDetail, Cart, Checkout, Confirmation } from './pages/shop'
import Home from './pages/home'
import Account from './pages/account'
// Studio and admin load on demand, so shop pages stay light and
// never download the 3D preview code.
const Admin = lazy(() => import('./pages/admin'))
const DesignStudio = lazy(() => import('./features/design-editor/DesignStudio'))
import { store } from './lib/storage/local-store'
import type { ProductId } from './lib/shared/types'

export default function App() {
  const [route, setRoute] = useState<Route>({ page: 'home' })
  const go = (r: Route) => { setRoute(r); window.scrollTo({ top: 0 }) }
  useEffect(() => { document.title = 'AmrShop | Design it. See it. Own it.' }, [])

  let body: React.ReactNode
  switch (route.page) {
    case 'products': body = <Products key={route.query ?? ''} go={go} query={route.query} />; break
    case 'product': body = <ProductDetail id={route.id as ProductId} go={go} />; break
    case 'design': {
      const saved = route.designId ? store.designs().find((d) => d.id === route.designId) : undefined
      body = (
        <DesignStudio
          key={route.id + (route.designId ?? '') + (route.blank ? 'blank' : '')}
          productId={route.id as ProductId}
          initial={saved ? { color: saved.productColor, elements: saved.elements } : route.blank ? { color: '', elements: [] } : undefined}
          go={go}
        />
      )
      break
    }
    case 'cart': body = <Cart go={go} />; break
    case 'checkout': body = <Checkout go={go} />; break
    case 'confirmation': body = <Confirmation orderId={route.orderId} go={go} />; break
    case 'account': body = <Account key={route.tab ?? 'orders'} tab={route.tab} go={go} />; break
    case 'admin': body = <Admin />; break
    default: body = <Home go={go} />
  }
  return (
    <>
      <Header go={go} route={route} />
      <Suspense fallback={<main className="wrap page-top"><p className="muted">Loading</p></main>}>{body}</Suspense>
      <Footer go={go} />
      {route.page !== 'admin' && route.page !== 'design' ? <MobileBottomBar go={go} route={route} /> : null}
    </>
  )
}
