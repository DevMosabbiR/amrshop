// AmrShop, designed and built by Dev MosabbiR

// v1 storage. Everything lives in the browser localStorage until the
// Supabase backend is connected. This is demo storage, not a live backend:
// orders and designs stay on this device only.
import type { CartItem, Order, SavedDesign } from '../shared/types'

const KEYS = { cart: 'amrshop_cart', orders: 'amrshop_orders', designs: 'amrshop_designs' }

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full */ }
  window.dispatchEvent(new Event('amrshop-store'))
}

export const store = {
  cart: () => read<CartItem[]>(KEYS.cart, []),
  setCart: (v: CartItem[]) => write(KEYS.cart, v),
  orders: () => read<Order[]>(KEYS.orders, []),
  setOrders: (v: Order[]) => write(KEYS.orders, v),
  designs: () => read<SavedDesign[]>(KEYS.designs, []),
  setDesigns: (v: SavedDesign[]) => write(KEYS.designs, v),
}
