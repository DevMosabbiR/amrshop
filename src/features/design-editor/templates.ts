// AmrShop, designed and built by Dev MosabbiR

// Ready made starter designs customers can apply in one tap, then edit.
import type { DesignElement } from '../../lib/shared/types'
import { uid } from '../../lib/shared/types'

export interface Template { name: string; mood: string; make: () => DesignElement[] }
const text = (t: string, font: string, size: number, y: number, color = '#23201d'): DesignElement =>
  ({ id: uid(), kind: 'text', text: t, fontFamily: `'${font}', sans-serif`, size, x: 50, y, rotation: 0, color })
const shape = (s: DesignElement['shape'], size: number, y: number, color: string): DesignElement =>
  ({ id: uid(), kind: 'shape', shape: s, size, x: 50, y, rotation: 0, color })

export const TEMPLATES: Template[] = [
  { name: 'Birthday love', mood: 'Birthday', make: () => [shape('heart', 26, 30, '#ff6a3d'), text('Happy Birthday', 'Great Vibes', 15, 58), text('to my favourite person', 'Poppins', 6.5, 74, '#6f675e')] },
  { name: 'Wedding day', mood: 'Wedding', make: () => [text('Ayesha & Rahim', 'Playfair Display', 12, 42), shape('line', 34, 56, '#c9a45c'), text('14 February 2027', 'Marcellus', 7, 68, '#6f675e')] },
  { name: 'Coffee first', mood: 'Fun', make: () => [text('COFFEE', 'Bebas Neue', 22, 40), text('then everything else', 'Caveat', 11, 62, '#ff6a3d')] },
  { name: 'Company logo', mood: 'Corporate', make: () => [shape('rounded', 30, 34, '#23201d'), text('YOUR BRAND', 'Inter', 10, 62), text('tagline goes here', 'Inter', 6, 74, '#6f675e')] },
  { name: 'Bangla love', mood: 'Bangla', make: () => [text('ভালোবাসা', 'Hind Siliguri', 18, 44, '#e8501f'), text('তোমার জন্য সবসময়', 'Hind Siliguri', 8, 66, '#6f675e')] },
  { name: 'Best mom', mood: 'Family', make: () => [shape('star', 22, 28, '#e9b44c'), text('Best Mom Ever', 'Dancing Script', 14, 56), text('thank you for everything', 'Poppins', 6.5, 72, '#6f675e')] },
]
