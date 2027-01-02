// AmrShop, designed and built by Dev MosabbiR

// Customer landing page: a real shop storefront, assembled from
// section files so each block can change on its own.
import { Hero, TrustStrip, Shelf, HowItWorks, TemplateStrip, Journey, Faq, FinalCta } from './sections'
import type { Route } from '../../components/shop/Header'

export default function Home({ go }: { go: (r: Route) => void }) {
  return (
    <main>
      <Hero go={go} />
      <TrustStrip />
      <Shelf go={go} />
      <HowItWorks go={go} />
      <TemplateStrip go={go} />
      <Journey go={go} />
      <Faq />
      <FinalCta go={go} />
    </main>
  )
}
