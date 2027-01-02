// AmrShop, designed and built by Dev MosabbiR

// Customer home page, marketplace style: promo hero with product
// photos, occasion tiles, best sellers, collection, create banner,
// templates, how it works, journey, questions and final call.
import { Hero, OfferStrip, OccasionTiles, BestSellers, Shelf, CreateBanner, TemplateStrip, HowItWorks, TrustStrip, Journey, Faq, FinalCta } from './sections'
import type { Route } from '../../components/shop/Header'

export default function Home({ go }: { go: (r: Route) => void }) {
  return (
    <main>
      <Hero go={go} />
      <OfferStrip />
      <OccasionTiles go={go} />
      <BestSellers go={go} />
      <Shelf go={go} />
      <CreateBanner go={go} />
      <TemplateStrip go={go} />
      <HowItWorks go={go} />
      <TrustStrip />
      <Journey go={go} />
      <Faq />
      <FinalCta go={go} />
    </main>
  )
}
