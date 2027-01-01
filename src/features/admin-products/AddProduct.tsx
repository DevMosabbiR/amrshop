// AmrShop, designed and built by Dev MosabbiR

// Admin Add Product with auto mockup. The admin uploads 4 to 6 photos of
// a blank real product, drags a box over the printable surface on the
// front photo, and saves. The shop then creates the product page, design
// studio mockup, rotation across the angle photos, downloads, cart and
// order flow automatically. Products and photos live in browser storage
// for now, with a size guard, until backend storage arrives.
import { useRef, useState } from 'react'
import type { AdminProduct } from '../../lib/shared/types'
import { taka, uid } from '../../lib/shared/types'
import {
  adminProducts, saveAdminProducts, adminProductsBytes, ADMIN_PRODUCTS_LIMIT_BYTES,
} from '../../lib/storage/admin-products-store'

type Slot = 'front' | 'back' | 'left' | 'right' | 'angle'
const SLOTS: { id: Slot; label: string; hint: string }[] = [
  { id: 'front', label: 'Front photo', hint: 'Required. The design prints on this view.' },
  { id: 'back', label: 'Back photo', hint: 'Shown when the customer spins to the back.' },
  { id: 'left', label: 'Left photo', hint: 'Shown at the left side view.' },
  { id: 'right', label: 'Right photo', hint: 'Shown at the right side view.' },
  { id: 'angle', label: 'Angle photo', hint: 'A three quarter view for smooth turning.' },
]

const blank = () => ({
  id: '', name: '', price: 500, tagline: '',
  shape: 'cylinder' as AdminProduct['shape'],
  photos: {} as Partial<Record<Slot, string>>,
  print: { x: 0.3, y: 0.35, w: 0.4, h: 0.3 },
})

// Shrink uploads before storage so several products fit in the browser.
function shrinkPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.naturalWidth * scale)
      canvas.height = Math.round(img.naturalHeight * scale)
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.86))
    }
    img.onerror = reject
    img.src = url
  })
}

export default function AddProduct({ onChange }: { onChange: () => void }) {
  const [form, setForm] = useState(blank())
  const [message, setMessage] = useState('')
  const [list, setList] = useState<AdminProduct[]>(() => adminProducts())
  const frame = useRef<HTMLDivElement>(null)
  const drag = useRef<{ mode: 'move' | 'resize'; x: number; y: number; print: typeof form.print } | null>(null)

  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const pickPhoto = async (slot: Slot, file: File | undefined) => {
    if (!file) return
    const dataUrl = await shrinkPhoto(file)
    set({ photos: { ...form.photos, [slot]: dataUrl } })
  }

  const pointer = (mode: 'move' | 'resize') => (e: React.PointerEvent) => {
    e.preventDefault(); e.stopPropagation()
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { mode, x: e.clientX, y: e.clientY, print: { ...form.print } }
  }
  const moveBox = (e: React.PointerEvent) => {
    if (!drag.current || !frame.current) return
    const rect = frame.current.getBoundingClientRect()
    const dx = (e.clientX - drag.current.x) / rect.width
    const dy = (e.clientY - drag.current.y) / rect.height
    const p = { ...drag.current.print }
    if (drag.current.mode === 'move') {
      p.x = Math.min(1 - p.w, Math.max(0, p.x + dx))
      p.y = Math.min(1 - p.h, Math.max(0, p.y + dy))
    } else {
      p.w = Math.min(1 - p.x, Math.max(0.05, p.w + dx))
      p.h = Math.min(1 - p.y, Math.max(0.05, p.h + dy))
    }
    set({ print: p })
  }

  const save = () => {
    if (!form.name.trim()) return setMessage('Give the product a name first.')
    if (!form.photos.front) return setMessage('Add the front photo first. The mockup is built from it.')
    if (!(form.price > 0)) return setMessage('Set a price above zero.')
    const product: AdminProduct = {
      id: form.id || 'added-' + uid(),
      name: form.name.trim(),
      price: Math.round(form.price),
      tagline: form.tagline.trim(),
      shape: form.shape,
      photos: { front: form.photos.front, back: form.photos.back, left: form.photos.left, right: form.photos.right, angle: form.photos.angle },
      print: form.print,
      createdAt: new Date().toISOString(),
    }
    const next = form.id
      ? list.map((p) => (p.id === form.id ? product : p))
      : [product, ...list]
    const result = saveAdminProducts(next)
    if (!result.ok) return setMessage(result.message ?? 'Could not save.')
    setList(next)
    setForm(blank())
    setMessage(`Saved. ${product.name} is now live in the shop with its own design studio mockup.`)
    onChange()
  }

  const edit = (p: AdminProduct) => {
    setForm({
      id: p.id, name: p.name, price: p.price, tagline: p.tagline,
      shape: p.shape, photos: { ...p.photos }, print: { ...p.print },
    })
    setMessage(`Editing ${p.name}. Drag the box to move the print area, pull its corner to resize, then save.`)
  }

  const remove = (p: AdminProduct) => {
    if (!window.confirm(`Delete ${p.name} from the shop?`)) return
    const next = list.filter((x) => x.id !== p.id)
    saveAdminProducts(next)
    setList(next)
    if (form.id === p.id) setForm(blank())
    setMessage(`${p.name} deleted.`)
    onChange()
  }

  const usedMb = (adminProductsBytes() / 1_000_000).toFixed(1)
  const limitMb = (ADMIN_PRODUCTS_LIMIT_BYTES / 1_000_000).toFixed(1)

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="card" style={{ padding: 24, lineHeight: 1.7 }}>
        <h3 style={{ fontSize: 20, marginBottom: 8 }}>Two ways to add a real product</h3>
        <p className="muted" style={{ margin: '0 0 8px' }}>
          Way one: send 4 to 6 photos of the product to Eli. Eli cleans and calibrates
          them and adds the product in code, like the mug, bottle, plate and pen.
        </p>
        <p className="muted" style={{ margin: '0 0 8px' }}>
          Way two: add it yourself below. Upload the photos, drag the print area box
          over the printable surface, and the mockup is created automatically.
        </p>
        <p className="muted" style={{ margin: 0 }}>
          Photo tips: blank product with nothing printed on it, front view straight,
          good light, plain background, and the product in the same position in every
          angle photo. Added products and photos are stored in this browser for now
          ({usedMb} of {limitMb} MB used). Bigger storage arrives with the backend.
        </p>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 20, marginBottom: 16 }}>{form.id ? 'Edit product' : 'Add a product'}</h3>
        <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
          <div>
            <label>Product name</label>
            <input value={form.name} placeholder="Example: Travel Tumbler"
              onChange={(e) => set({ name: e.target.value })} />
          </div>
          <div>
            <label>Price in taka</label>
            <input type="number" min={1} value={form.price}
              onChange={(e) => set({ price: Number(e.target.value) })} />
          </div>
          <div>
            <label>Short tagline</label>
            <input value={form.tagline} placeholder="Example: Your design on the road"
              onChange={(e) => set({ tagline: e.target.value })} />
          </div>
          <div>
            <label>Shape type</label>
            <select value={form.shape} onChange={(e) => set({ shape: e.target.value as AdminProduct['shape'] })}>
              <option value="cylinder">Round body, like bottle, mug or pen</option>
              <option value="disc">Round flat face, like a plate</option>
              <option value="flat">Flat face, like a box or card</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', marginTop: 18 }}>
          {SLOTS.map((slot) => (
            <div key={slot.id}>
              <label>{slot.label}</label>
              {form.photos[slot.id] && (
                <img src={form.photos[slot.id]} alt={slot.label}
                  style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 12, display: 'block', marginBottom: 8 }} />
              )}
              <input type="file" accept="image/*" style={{ padding: 8 }}
                onChange={(e) => pickPhoto(slot.id, e.target.files?.[0])} />
              <p className="muted" style={{ fontSize: 12.5, lineHeight: 1.5, margin: '6px 0 0' }}>{slot.hint}</p>
            </div>
          ))}
        </div>

        {form.photos.front && (
          <div style={{ marginTop: 20 }}>
            <label>Print area. Drag the box over the printable surface, pull the corner to resize.</label>
            <div ref={frame} style={{ position: 'relative', maxWidth: 520, margin: '10px auto 0', borderRadius: 16, overflow: 'hidden', touchAction: 'none' }}>
              <img src={form.photos.front} alt="Front product photo"
                style={{ width: '100%', display: 'block' }} draggable={false} />
              <div
                onPointerDown={pointer('move')} onPointerMove={moveBox}
                onPointerUp={() => { drag.current = null }}
                style={{
                  position: 'absolute', cursor: 'move',
                  left: `${form.print.x * 100}%`, top: `${form.print.y * 100}%`,
                  width: `${form.print.w * 100}%`, height: `${form.print.h * 100}%`,
                  border: '2.5px dashed #ff6a3d', borderRadius: form.shape === 'disc' ? '50%' : 10,
                  background: 'rgba(255,106,61,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                <span style={{
                  fontFamily: 'Playfair Display, serif', fontWeight: 700, color: '#fff',
                  textShadow: '0 1px 8px rgba(0,0,0,0.65)', fontSize: 'clamp(14px,3vw,24px)',
                  pointerEvents: 'none', textAlign: 'center', padding: 4,
                }}>Your design</span>
                <span
                  onPointerDown={pointer('resize')} onPointerMove={moveBox}
                  onPointerUp={() => { drag.current = null }}
                  style={{
                    position: 'absolute', right: -11, bottom: -11, width: 22, height: 22,
                    borderRadius: '50%', background: '#ff6a3d', border: '3px solid #fff',
                    cursor: 'nwse-resize', touchAction: 'none',
                  }} />
              </div>
            </div>
            <p className="muted" style={{ textAlign: 'center', fontSize: 13.5, marginTop: 10 }}>
              The sample words show where customer designs will print. Keep the box
              inside the real surface so nothing spills over the edge.
            </p>
          </div>
        )}

        {message && <p style={{ lineHeight: 1.65, marginTop: 16 }}>{message}</p>}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
          <button className="btn coral" onClick={save}>
            {form.id ? 'Save changes' : 'Save product and create mockup'}
          </button>
          {form.id && <button className="btn ghost" onClick={() => setForm(blank())}>Cancel editing</button>}
        </div>
      </div>

      {list.length > 0 && (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' }}>
          {list.map((p) => (
            <div key={p.id} className="card" style={{ overflow: 'hidden' }}>
              <img src={p.photos.front} alt={p.name}
                style={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }} />
              <div style={{ padding: 18 }}>
                <h3 style={{ fontSize: 19 }}>{p.name}</h3>
                <div className="price" style={{ margin: '6px 0' }}>{taka(p.price)}</div>
                <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, margin: '0 0 14px' }}>
                  Added from the admin panel. Live in the shop with auto mockup.
                </p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn ghost small" onClick={() => edit(p)}>Edit print area</button>
                  <button className="chip" onClick={() => remove(p)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
