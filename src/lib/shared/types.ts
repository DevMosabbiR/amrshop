// AmrShop, designed and built by Dev MosabbiR

// Shared types only. Customer and admin both read these shapes.
// No page, component or business logic lives here.

export type BuiltInProductId = 'pen' | 'mug' | 'bottle' | 'plate'
// Built in products plus any product the admin adds from the panel.
export type ProductId = string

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
  opacity?: number
  align?: 'left' | 'center' | 'right'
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

// Photo mockup geometry. Coordinates are fractions of the product photo,
// so the design always lands on the real product surface in the picture.
export type MaskPart =
  | { kind: 'roundRect'; x: number; y: number; w: number; h: number; r: number }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { kind: 'ring'; cx: number; cy: number; rx: number; ry: number; irx: number; iry: number }
  | { kind: 'polygon'; points: [number, number][] }

export interface PhotoMockup {
  src: string
  // Vertical focal point of the photo crop, 0 top to 1 bottom.
  focalY: number
  // Extra crop zoom so the product fills the frame like a real photo.
  zoom: number
  // The color the product has in the photo. Other colors tint from here.
  baseColor: string
  baseTone: 'light' | 'dark'
  // Left and right edges of the printable surface in the photo.
  surface: { left: number; right: number }
  // Where the customer design prints, in photo fractions.
  print: { x: number; y: number; w: number; h: number }
  shape: 'cylinder' | 'disc' | 'flat'
  // Product silhouette, used to tint color options without touching
  // the background of the photo.
  mask: MaskPart[]
}

// A product the admin added from the panel with uploaded photos. The
// mockup, product page and studio are created automatically from the
// photos plus the calibrated print area box on the front photo.
export interface AdminProduct {
  id: string
  name: string
  price: number
  tagline: string
  shape: 'cylinder' | 'disc' | 'flat'
  photos: { front: string; back?: string; left?: string; right?: string; angle?: string }
  print: { x: number; y: number; w: number; h: number }
  createdAt: string
}
