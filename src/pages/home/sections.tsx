// AmrShop, designed and built by Dev MosabbiR

// Landing page sections, each one a real shop block: storefront hero,
// trust strip, product shelf, how ordering works, why shop here,
// template ideas, order journey, questions and the final call to buy.
import { useState } from 'react'
import { allProducts } from '../../features/products/registry'
import LazyProduct3D from '../../features/mockup-3d/LazyProduct3D'
import { TEMPLATES } from '../../features/design-editor/templates'
import { taka, type DesignElement } from '../../lib/shared/types'
import { ProductCard, SAMPLES } from '../shop'
import type { Route } from '../../components/shop/Header'

type Go = (r: Route) => void

const HERO_PHOTOS = ['mug', 'bottle', 'plate', 'pen', 'bottle', 'mug', 'pen', 'plate']

export function Hero({ go }: { go: Go }) {
  const cheapest = Math.min(...allProducts().map((p) => p.price))
  const [query, setQuery] = useState('')
  return (
    <section className="shop-hero">
      <div className="hero-collage" aria-hidden="true">
        <div className="hero-collage-track">
          {[...HERO_PHOTOS, ...HERO_PHOTOS].map((id, i) => (
            <img key={i} src={`/products/${id}/mockup.webp`} alt="" loading={i < 4 ? 'eager' : 'lazy'} />
          ))}
        </div>
        <div className="hero-collage-shade" />
      </div>
      <div className="wrap hero">
        <div className="hero-copy">
          <p className="eyebrow">Custom print shop · Dhaka to your door</p>
          <h1>
            Your photo on a mug.
            <span className="hero-serif"> Printed beautifully.</span>
          </h1>
          <p className="hero-sub">
            Shop mugs, bottles, plates and pens with your own photo, logo or words.
            Turn the real product in 3D, check every side, then order in minutes.
          </p>
          <form
            className="hero-search"
            onSubmit={(e) => { e.preventDefault(); go({ page: 'products', query: query.trim() }) }}
          >
            <span aria-hidden="true" className="search-icon">⌕</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search mug, bottle, plate, pen"
              aria-label="Search products"
            />
            <button type="submit">Search the shop</button>
          </form>
          <div className="hero-ctas">
            <button className="btn coral big" onClick={() => go({ page: 'design', id: 'mug' })}>
              Design your mug
            </button>
            <button className="btn ghost big" onClick={() => go({ page: 'products' })}>
              Shop all products
            </button>
          </div>
          <div className="hero-meta">
            <span><strong>From {taka(cheapest)}</strong> per product</span>
            <span>Cash on delivery</span>
            <span>Print checked by hand</span>
            <span>Delivery across Bangladesh</span>
          </div>
        </div>
        <div className="press-stage hero-stage">
          <span className="press-mark press-mark-tl">+</span>
          <span className="press-mark press-mark-tr">+</span>
          <span className="stage-badge">Live 3D · drag it</span>
          <LazyProduct3D productId="mug" color="#ffffff" elements={SAMPLES.mug} height={520} autoRotate={false} />
          <p className="stage-caption">Hold the mug and turn it. This is the product you will receive.</p>
        </div>
      </div>
    </section>
  )
}

export function OfferStrip() {
  const offers = [
    'Cash on delivery across Bangladesh',
    'Free 3D preview before you pay',
    'Design checked by hand before printing',
    'bKash and Nagad accepted',
    'Track printing and courier in your account',
  ]
  return (
    <div className="offer-strip" aria-label="Shop offers">
      <div className="offer-track">
        {[...offers, ...offers].map((o, i) => <span key={i}>{o}<em aria-hidden="true">✦</em></span>)}
      </div>
    </div>
  )
}

export function BestSellers({ go }: { go: Go }) {
  const picks = allProducts().slice(0, 4)
  return (
    <section className="wrap section best-sellers">
      <div className="section-head">
        <div>
          <p className="eyebrow">Best selling</p>
          <h2>Most loved in the shop</h2>
        </div>
        <button className="btn ghost" onClick={() => go({ page: 'products' })}>Shop everything</button>
      </div>
      <div className="best-row">
        {picks.map((p, i) => (
          <article key={p.id} className="best-card">
            <button className={`best-photo${p.id === 'bottle' ? ' best-photo-bottle' : ''}`} onClick={() => go({ page: 'product', id: p.id })} aria-label={`View ${p.name}`}>
              <img src={`/products/${p.id}/mockup.webp`} alt={p.name} loading="lazy" />
              <span className="best-rank">No {i + 1}</span>
            </button>
            <div className="best-body">
              <div className="product-card-head">
                <h3>{p.name}</h3>
                <span className="price">{taka(p.price)}</span>
              </div>
              <p className="product-card-meta">Ready in about {p.deliveryDays} days · Cash on delivery</p>
              <button className="btn coral" onClick={() => go({ page: 'design', id: p.id })}>
                Design yours
              </button>
            </div>
          </article>
        ))}
      </div>
      <div className="pay-strip">
        <span>We deliver across Bangladesh</span>
        <strong>bKash</strong><strong>Nagad</strong><strong>Cash on delivery</strong>
        <span>Pay when your product reaches you</span>
      </div>
    </section>
  )
}

export function RecentlyDesigned({ go }: { go: Go }) {
  const ideas: [string, string][] = [
    ['mug', 'Birthday mug with a photo'],
    ['bottle', 'Name bottle for the gym'],
    ['plate', 'Wedding plate with two names'],
    ['pen', 'Office pen with a logo'],
    ['mug', 'Morning mug with a quote'],
    ['bottle', 'Team bottle for the office'],
  ]
  return (
    <section className="recent-band">
      <div className="wrap section-head">
        <div>
          <p className="eyebrow">Fresh from the studio</p>
          <h2>Recently designed ideas</h2>
        </div>
        <button className="btn ghost" onClick={() => go({ page: 'design', id: 'mug' })}>Start your design</button>
      </div>
      <div className="recent-track" aria-label="Recently designed product ideas">
        {[...ideas, ...ideas].map(([id, label], i) => (
          <button key={i} className="recent-card" onClick={() => go({ page: 'design', id })}>
            <img src={`/products/${id}/mockup.webp`} alt="" loading="lazy" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function TrustStrip() {
  const items: [string, string][] = [
    ['Print checked by hand', 'We look at every design before it goes to print.'],
    ['True 3D before you buy', 'Turn the product and see your design on every side.'],
    ['Cash on delivery', 'Pay bKash, Nagad, or cash when it reaches you.'],
    ['Track every step', 'Printing, packing and courier, visible in your account.'],
  ]
  return (
    <section className="wrap trust-strip" aria-label="Why shop with AmrShop">
      {items.map(([t, d]) => (
        <div key={t} className="trust-item">
          <span className="trust-tick" aria-hidden="true">✓</span>
          <div><strong>{t}</strong><p>{d}</p></div>
        </div>
      ))}
    </section>
  )
}

export function Shelf({ go }: { go: Go }) {
  return (
    <section className="wrap section">
      <div className="section-head">
        <div>
          <p className="eyebrow">Shop the shelf</p>
          <h2>Pick a product, make it <span className="serif">personal</span></h2>
        </div>
        <button className="btn ghost" onClick={() => go({ page: 'products' })}>View all products</button>
      </div>
      <div className="category-row" aria-label="Product categories">
        {allProducts().map((p) => (
          <button key={p.id} className="category-chip" onClick={() => go({ page: 'product', id: p.id })}>
            {p.name}<span>{taka(p.price)}</span>
          </button>
        ))}
      </div>
      <div className="grid shelf-grid">
        {allProducts().map((p) => <ProductCard key={p.id} id={p.id} go={go} />)}
      </div>
    </section>
  )
}

export function HowItWorks({ go }: { go: Go }) {
  const steps: [string, string, string][] = [
    ['01', 'Design it', 'Upload a photo or logo, remove its background in one tap, add words from a big free font library.'],
    ['02', 'See it in 3D', 'Turn the whole product in your hand. Download a PNG or JPEG preview and share it before you order.'],
    ['03', 'We print and deliver', 'Order with bKash, Nagad or cash on delivery. Follow printing and courier steps until it is at your door.'],
  ]
  return (
    <section className="section-band">
      <div className="wrap">
        <p className="eyebrow">How ordering works</p>
        <h2>From your phone to your doorstep</h2>
        <div className="grid steps-grid">
          {steps.map(([n, t, d]) => (
            <article key={n} className="step-card">
              <span className="step-number">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <button className="btn coral" onClick={() => go({ page: 'design', id: 'mug', blank: true })}>
          Start with a blank mug
        </button>
      </div>
    </section>
  )
}

export function TemplateStrip({ go }: { go: Go }) {
  return (
    <section className="wrap section">
      <div className="template-banner">
        <div>
          <p className="eyebrow light">Ready templates</p>
          <h2>Birthday, wedding, office gift. Start from a template.</h2>
          <p className="template-sub">
            Open a ready design in the studio, change the words and photo,
            and it becomes a gift that looks made only for them.
          </p>
          <div className="template-tags">
            {TEMPLATES.map((t) => <span key={t.name}>{t.name}</span>)}
          </div>
          <button className="btn coral" onClick={() => go({ page: 'design', id: 'mug' })}>
            Open the design studio
          </button>
        </div>
        <div className="template-mini">
          <LazyProduct3D productId="plate" color="#ffffff" elements={SAMPLES.plate} height={340} autoRotate />
        </div>
      </div>
    </section>
  )
}

export function Journey({ go }: { go: Go }) {
  const steps = ['Order received', 'Design checked', 'Printing', 'Packed and couriered', 'Delivered']
  return (
    <section className="wrap section journey">
      <div>
        <p className="eyebrow">After you order</p>
        <h2>You always know where your product is</h2>
        <p className="muted journey-sub">
          No guessing, no chasing. Your account shows the full journey with the
          expected delivery date, from the moment we receive your design.
        </p>
        <button className="btn ghost" onClick={() => go({ page: 'account', tab: 'tracking' })}>
          Track my order
        </button>
      </div>
      <ol className="journey-steps">
        {steps.map((s, i) => (
          <li key={s} className={i < 2 ? 'done' : ''}>
            <span className="journey-dot">{i < 2 ? '✓' : i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Faq() {
  const faqs: [string, string][] = [
    ['Can I see my design before printing?', 'Yes. The studio shows your product in true 3D. Turn it, zoom in, and download a PNG or JPEG preview free before you order.'],
    ['My photo has a busy background. What can I do?', 'Use Remove background inside the studio. It cuts out your subject so only that prints on the product.'],
    ['How do I pay?', 'bKash, Nagad, or cash on delivery. You choose at checkout and pay cash only when the courier hands you the product.'],
    ['What if my photo is blurry?', 'We check every design by hand before printing. If a photo is too small for a clean print, we tell you before we print.'],
    ['How long does delivery take?', 'Each product page shows its ready time. After printing, your account tracks the courier journey to your door.'],
  ]
  return (
    <section className="wrap section faq">
      <p className="eyebrow">Questions</p>
      <h2>Before you order</h2>
      <div className="faq-list">
        {faqs.map(([q, a]) => (
          <details key={q} className="faq-item">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function FinalCta({ go }: { go: Go }) {
  const elements: DesignElement[] = SAMPLES.bottle
  return (
    <section className="wrap section">
      <div className="final-cta">
        <div>
          <h2>Make something only you could give.</h2>
          <p>Your words, your photo, printed on a product they will use every day.</p>
          <div className="hero-ctas">
            <button className="btn coral big" onClick={() => go({ page: 'products' })}>Shop products</button>
            <button className="btn light big" onClick={() => go({ page: 'design', id: 'bottle' })}>Design a bottle</button>
          </div>
        </div>
        <div className="final-cta-stage">
          <LazyProduct3D productId="bottle" color="#2749a6" elements={elements} height={360} autoRotate />
        </div>
      </div>
    </section>
  )
}
