// AmrShop, designed and built by Dev MosabbiR

// The one shared order status list, so customer tracking and the admin
// panel always show the same words. Nothing else is shared between sides.
import type { OrderStatus } from './types'

export const ORDER_STEPS: { id: OrderStatus; label: string; hint: string }[] = [
  { id: 'received', label: 'Order received', hint: 'We got your order and design.' },
  { id: 'design-checking', label: 'Design checking', hint: 'We check print quality by hand.' },
  { id: 'printing', label: 'Printing', hint: 'Your product is being printed.' },
  { id: 'ready', label: 'Ready', hint: 'Packed and ready to leave.' },
  { id: 'courier', label: 'With courier', hint: 'On the way to your address.' },
  { id: 'delivered', label: 'Delivered', hint: 'Enjoy your custom product.' },
]

export const statusLabel = (s: OrderStatus) =>
  s === 'cancelled' ? 'Cancelled' : ORDER_STEPS.find((x) => x.id === s)?.label ?? s
