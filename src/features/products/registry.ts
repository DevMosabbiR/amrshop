// AmrShop, designed and built by Dev MosabbiR

// The full catalogue the shop shows: built in products from their folders,
// plus products the admin added from the panel with uploaded photos.
// Admin added products get their photo mockup automatically from the
// calibrated print area box, so studio, rotation, download, cart and
// orders all work for them exactly like built in products.
import { PRODUCTS, PHOTO_MOCKUPS } from './index'
import { adminProducts } from '../../lib/storage/admin-products-store'
import type { AdminProduct, PhotoMockup, ProductId } from '../../lib/shared/types'

export interface CatalogueProduct {
  id: ProductId
  name: string
  tagline: string
  description: string
  price: number
  colors: { name: string; hex: string }[]
  printSize: string
  deliveryDays: number
  image: string
  adminAdded?: boolean
}

export function adminPhotoMockup(p: AdminProduct): PhotoMockup {
  const pad = p.print.w * 0.22
  return {
    src: p.photos.front,
    focalY: 0.5,
    zoom: 1,
    baseColor: '#ffffff',
    baseTone: 'light',
    surface: {
      left: Math.max(0, p.print.x - pad),
      right: Math.min(1, p.print.x + p.print.w + pad),
    },
    print: p.print,
    shape: p.shape,
    mask: [],
  }
}

export function allProducts(): CatalogueProduct[] {
  const added: CatalogueProduct[] = adminProducts().map((p) => ({
    id: p.id,
    name: p.name,
    tagline: p.tagline || 'Made personal by you',
    description: 'Your design printed on the real product, previewed on its own photos before you order.',
    price: p.price,
    colors: [{ name: 'As pictured', hex: '#ffffff' }],
    printSize: 'Print area set by the shop',
    deliveryDays: 4,
    image: p.photos.front,
    adminAdded: true,
  }))
  const builtIn = PRODUCTS.map((p) => ({ ...p, image: `/products/${p.id}/mockup.webp` }))
  return [...builtIn, ...added]
}

export function catalogueById(id: ProductId): CatalogueProduct {
  const all = allProducts()
  return all.find((p) => p.id === id) ?? all[0]
}

export function photoMockupFor(id: ProductId): PhotoMockup {
  const builtIn = (PHOTO_MOCKUPS as Record<string, PhotoMockup>)[id]
  if (builtIn) return builtIn
  const added = adminProducts().find((p) => p.id === id)
  return added ? adminPhotoMockup(added) : PHOTO_MOCKUPS.mug
}

export function adminProductById(id: ProductId): AdminProduct | undefined {
  return adminProducts().find((p) => p.id === id)
}
