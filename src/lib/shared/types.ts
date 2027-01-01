// AmrShop, designed and built by Dev MosabbiR

// Shared types only. Customer and admin both read these shapes.
// No page, component or business logic lives here.

export type ProductId = 'pen' | 'mug' | 'bottle' | 'plate'

export type ElementKind = 'text' | 'image' | 'shape'
export type ShapeKind = 'circle' | 'rounded' | 'star' | 'heart' | 'line'

export interface DesignElement {
  id: string
  kind: ElementKind
  // Position inside the print area, 0 to 100 on both axes.
  x: number
  y: number
  // Size as a percentage of the print area width.
  size: number
  rotation: number
  color: string
  text?: string
  fontFamily?: string
  bold?: boolean
  italic?: boolean
  src?: string
  shape?: ShapeKind
}

export interface SavedDesign {
  id: string
  name: string
  productId: ProductId
  productColor: string
  elements: DesignElement[]
  createdAt: string
}

export interface CartItem {
  id: string
  productId: ProductId
  productName: string
  productColor: string
  unitPrice: number
  quantity: number
  elements: DesignElement[]
}

export type OrderStatus =
  | 'received'
  | 'design-checking'
  | 'printing'
  | 'ready'
  | 'courier'
  | 'delivered'
  | 'cancelled'

export interface Order {
  id: string
  customerName: string
  phone: string
  address: string
  payment: 'bKash' | 'Nagad' | 'Cash on delivery'
  items: CartItem[]
  total: number
  status: OrderStatus
  createdAt: string
  estimatedDelivery: string
  courierNote?: string
}

export const uid = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4)

export const taka = (n: number) => '৳' + n.toLocaleString('en-IN')
