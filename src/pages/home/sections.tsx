// AmrShop, designed and built by Dev MosabbiR

// Home sections, marketplace style. Every visual here is a light
// WebP product photo. No 3D on the home page: the 3D preview lives
// only in the design studio.
import { allProducts } from '../../features/products/registry'
import { TEMPLATES } from '../../features/design-editor/templates'
import { taka } from '../../lib/shared/types'
import { ProductCard, ProductImage } from '../shop'
import type { Route } from '../../components/shop/Header'

type Go = (r: Route) => void

export function Hero({ go }: { go: Go }) {
  const cheapest = Math.min(...allProducts().map((p) => p.price))
  const tiles = allProducts().slice(0, 4)
  return (
    <section className="wrap hero">
      <div className="hero-copy">
        <p className="eyebrow">Personalised gifts, printed in Bangladesh</p>
        <h1>Your photo. Your words. <span>On a product they will love.</span></h1>
        <p className="hero-sub">
          Shop mugs, bottles, plates and pens, personalise each one with
          your own design, check it in a 360 degree 3D preview, and we
          print and deliver it to your door.
        </p>
        <div className="hero-ctas">
          <button className="btn primary big" onClick={() => go({ page: 'products' })}>Shop personalised gifts</button>
          <button className="btn ghost big" onClick={() => go({ page: 'design', id: 'mug', blank: true })}>Create your own</button>
        </div>
        <div className="hero-meta">
          <span><strong>From {taka(cheapest)}</strong></span>
          <span>Cash on delivery</span>
          <span>Print checked by hand</span>
        </div>
      </div>
      <div className="hero-grid" aria-label="Featured products">
        {tiles.map((p, i) => (
          <button key={p.id} className="hero-tile" onClick={() => go({ page: 'product', id: p.id })}>
            <ProductImage id={p.id} name={p.name} eager={i < 2} />
            <span className="hero-tile-label">{p.name}<strong>{taka(p.price)}</strong></span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function OfferStrip() {
  const offers = [
    'Cash on delivery across Bangladesh',
    'Free 3D preview in the studio',
    'Design checked by hand before printing',
    'bKash and Nagad accepted',
  ]
  return (
    <div className="offer-strip" aria-label="Shop offers">
      <div className="wrap offer-row">
        {offers.map((o) => <span key={o}>{o}</span>)}
      </div>
    </div>
  )
}

export function OccasionTiles({ go }: { go: Go }) {
  const tiles: [string, string, string][] = [
    ['mug', 'Birthday gifts', 'Photo mugs and more'],
    ['plate', 'Wedding gifts', 'Names and dates in print'],
    ['pen', 'Corporate gifts', 'Logo pens for your team'],
    ['bottle', 'Gifts for him', 'Name bottles he will use daily'],
  ]
  return (
    <section className="wrap section">
      <div className="section-head">
        <div><p className="eyebrow">Shop by occasion</p><h2>Find the right gift</h2></div>
      </div>
      <div className="occasion-grid">
        {tiles.map(([id, title, sub]) => (
          <button key={title} className="occasion-tile" onClick={() => go({ page: 'product', id })}>
            <ProductImage id={id} name={title} />
            <span className="occasion-label"><strong>{title}</strong><small>{sub}</small></span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function BestSellers({ go }: { go: Go }) {
  return (
    <section className="wrap section">
      <div className="section-head">
        <div><p className="eyebrow">Best selling</p><h2>Most loved in the shop</h2></div>
        <button className="btn ghost" onClick={() => go({ page: 'products' })}>Shop everything</button>
      </div>
      <div className="grid shelf-grid">
        {allProducts().slice(0, 4).map((p, i) => (
          <ProductCard key={p.id} id={p.id} go={go} tag={`Best seller No ${i + 1}`} />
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

export function Shelf({ go }: { go: Go }) {
  return (
    <section className="wrap section">
      <div className="section-head">
        <div><p className="eyebrow">Shop the collection</p><h2>Pick a product, make it personal</h2></div>
        <button className="btn ghost" onClick={() => go({ page: 'products' })}>View all products</button>
      </div>
      <div className="grid shelf-grid">
        {allProducts().map((p) => <ProductCard key={p.id} id={p.id} go={go} />)}
      </div>
    </section>
  )
}

export function CreateBanner({ go }: { go: Go }) {
  return (
    <section className="wrap section">
      <div className="create-banner">
        <div>
          <p className="eyebrow light">Create your own</p>
          <h2>Start blank. Make it yours in minutes.</h2>
          <p>
            Upload a photo or logo, remove its background in one tap, add
            words from a big free font library, then turn the product in
            the 3D preview before you order.
          </p>
          <div className="hero-ctas">
            <button className="btn light big" onClick={() => go({ page: 'design', id: 'mug', blank: true })}>Open the studio</button>
            <button className="btn outline-light big" onClick={() => go({ page: 'products' })}>Browse products</button>
          </div>
        </div>
        <div className="create-banner-photo">
          <ProductImage id="bottle" name="Steel Bottle" />
        </div>
      </div>
    </section>
  )
}

export function TemplateStrip({ go }: { go: Go }) {
  const ideas: [string, string, string][] = [
    ['mug', 'Birthday', 'Happy Birthday'],
    ['plate', 'Wedding', 'Ayesha and Rahim'],
    ['bottle', 'Name bottle', 'YOUR NAME'],
    ['pen', 'Office logo', 'Your Company'],
  ]
  return (
    <section className="wrap section">
      <div className="section-head">
        <div><p className="eyebrow">Ready templates</p><h2>Start from a design idea</h2></div>
        <button className="btn ghost" onClick={() => go({ page: 'design', id: 'mug' })}>Open the studio</button>
      </div>
      <div className="template-row">
        {ideas.map(([id, label, overlay]) => (
          <button key={label} className="template-card" onClick={() => go({ page: 'design', id })}>
            <ProductImage id={id} name={label} />
            <span className="template-overlay">{overlay}</span>
            <span className="template-label">{label} template</span>
          </button>
        ))}
      </div>
      <div className="template-tags">
        {TEMPLATES.map((t) => <span key={t.name}>{t.name}</span>)}
      </div>
    </section>
  )
}

export function HowItWorks({ go }: { go: Go }) {
  const steps: [string, string, string][] = [
    ['1', 'Personalise it', 'Pick a product, add your photo, logo or words in the studio.'],
    ['2', 'Preview in 3D', 'Turn the product 360 degrees, zoom in and download a free preview.'],
    ['3', 'We print and deliver', 'Order with bKash, Nagad or cash on delivery and track every step.'],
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
        <button className="btn primary" onClick={() => go({ page: 'design', id: 'mug', blank: true })}>
          Start with a blank mug
        </button>
      </div>
    </section>
  )
}

export function TrustStrip() {
  const items: [string, string][] = [
    ['Print checked by hand', 'We look at every design before it goes to print.'],
    ['3D preview in the studio', 'Turn the product and see your design on every side.'],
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

export function Journey({ go }: { go: Go }) {
  const steps = ['Order received', 'Design checked', 'Printing', 'Packed and couriered', 'Delivered']
  return (
    <section className="wrap section journey">
      <div>
        <p className="eyebrow">After you order</p>
        <h2>You always know where your product is</h2>
        <p className="muted journey-sub">
          Your account shows the full journey with the expected delivery
          date, from the moment we receive your design.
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
    ['Can I see my design before printing?', 'Yes. In the studio your product turns in full 360 degree 3D. Zoom in, move it around, and download a PNG or JPEG preview free before you order.'],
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
  return (
    <section className="wrap section">
      <div className="final-cta">
        <div>
          <h2>Make something only you could give.</h2>
          <p>Your words, your photo, printed on a product they will use every day.</p>
          <div className="hero-ctas">
            <button className="btn light big" onClick={() => go({ page: 'products' })}>Shop products</button>
            <button className="btn outline-light big" onClick={() => go({ page: 'design', id: 'bottle' })}>Design a bottle</button>
          </div>
        </div>
        <div className="final-cta-photo">
          <ProductImage id="mug" name="Ceramic Mug" />
        </div>
      </div>
    </section>
  )
}
