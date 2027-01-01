// AmrShop, designed and built by Dev MosabbiR

// Admin added products and their photos, kept in this browser for now.
// Photos are stored as data URLs with a size guard. When the Supabase
// backend arrives, this file swaps to database rows plus a storage bucket
// behind the same shapes, and nothing else has to change.
import type { AdminProduct } from '../shared/types'

const KEY = 'amrshop.adminProducts.v1'
export const ADMIN_PRODUCTS_LIMIT_BYTES = 4_200_000

let cacheRaw: string | null = null
let cache: AdminProduct[] = []

export function adminProducts(): AdminProduct[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw === cacheRaw) return cache
    cacheRaw = raw
    cache = raw ? (JSON.parse(raw) as AdminProduct[]) : []
    return cache
  } catch {
    return []
  }
}

export function saveAdminProducts(list: AdminProduct[]): { ok: boolean; message?: string } {
  const raw = JSON.stringify(list)
  if (raw.length > ADMIN_PRODUCTS_LIMIT_BYTES) {
    return {
      ok: false,
      message: 'Photos are too large for browser storage. Use fewer or smaller photos. Bigger storage arrives with the backend.',
    }
  }
  try {
    localStorage.setItem(KEY, raw)
    cacheRaw = raw
    cache = list
    return { ok: true }
  } catch {
    return { ok: false, message: 'Browser storage is full. Remove an added product or use smaller photos.' }
  }
}

export function adminProductsBytes(): number {
  try { return (localStorage.getItem(KEY) ?? '').length } catch { return 0 }
}
