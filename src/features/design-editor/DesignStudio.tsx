// AmrShop, designed and built by Dev MosabbiR

// The AmrShop design studio. Upload, text, a huge free font library,
// shapes, layers and live 360 preview on the real product shape.
import { useMemo, useRef, useState } from 'react'
import type { DesignElement, ProductId, ShapeKind } from '../../lib/shared/types'
import { taka, uid } from '../../lib/shared/types'
import { catalogueById } from '../products/registry'
import MockupCanvas from '../mockup-3d/MockupCanvas'
import { downloadPreview } from '../preview-download/download'
import { FONTS, FONT_CATEGORIES } from './fonts/font-library'
import { TEMPLATES } from './templates'
import { store } from '../../lib/storage/local-store'
import { Qty } from '../../components/ui/ui'
import type { Route } from '../../components/shop/Header'

const PALETTE = ['#23201d', '#ffffff', '#ff6a3d', '#e8501f', '#c9a45c', '#2e5e4e', '#27354d', '#7a4a7e', '#b03060', '#1f7a8c']
type Tab = 'text' | 'fonts' | 'upload' | 'shapes' | 'templates' | 'layers'

export default function DesignStudio({ productId, initial, go }: {
  productId: ProductId
  initial?: { color: string; elements: DesignElement[] }
  go: (r: Route) => void
}) {
  const product = catalogueById(productId)
  const [color, setColor] = useState(initial?.color ?? product.colors[0].hex)
  const [elements, setElements] = useState<DesignElement[]>(initial?.elements ?? [
    { id: uid(), kind: 'text', text: 'Your design', fontFamily: "'Playfair Display', serif", size: 15, x: 50, y: 46, rotation: 0, color: '#23201d' },
    { id: uid(), kind: 'text', text: 'made by you', fontFamily: "'Caveat', cursive", size: 10, x: 50, y: 66, rotation: 0, color: '#ff6a3d' },
  ])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('text')
  const [angle, setAngle] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [qty, setQty] = useState(1)
  const [fontQuery, setFontQuery] = useState('')
  const [fontCat, setFontCat] = useState('All')
  const [previewText, setPreviewText] = useState('AmrShop')
  const [notice, setNotice] = useState('')
  const history = useRef<DesignElement[][]>([])
  const fileRef = useRef<HTMLInputElement>(null)

  const selected = elements.find((e) => e.id === selectedId) ?? null
  const commit = (next: DesignElement[]) => {
    history.current.push(elements)
    if (history.current.length > 40) history.current.shift()
    setElements(next)
  }
  const patch = (id: string, part: Partial<DesignElement>) =>
    setElements((els) => els.map((e) => (e.id === id ? { ...e, ...part } : e)))
  const undo = () => {
    const prev = history.current.pop()
    if (prev) setElements(prev)
  }
  const addText = () => {
    const el: DesignElement = { id: uid(), kind: 'text', text: 'New text', fontFamily: "'Poppins', sans-serif", size: 13, x: 50, y: 50, rotation: 0, color: '#23201d' }
    commit([...elements, el]); setSelectedId(el.id)
  }
  const addShape = (shape: ShapeKind) => {
    const el: DesignElement = { id: uid(), kind: 'shape', shape, size: 26, x: 50, y: 50, rotation: 0, color: '#ff6a3d' }
    commit([...elements, el]); setSelectedId(el.id)
  }
  const onUpload = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const el: DesignElement = { id: uid(), kind: 'image', src: String(reader.result), size: 62, x: 50, y: 50, rotation: 0, color: '#000000' }
      commit([...elements, el]); setSelectedId(el.id)
      setNotice(file.size > 400_000 ? 'Photo added. For the sharpest print, a clear high quality photo works best.' : 'Photo added to your design.')
    }
    reader.readAsDataURL(file)
  }
  const moveLayer = (id: string, dir: 1 | -1) => {
    const i = elements.findIndex((e) => e.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= elements.length) return
    const next = [...elements]
    ;[next[i], next[j]] = [next[j], next[i]]
    commit(next)
  }
  const saveDesign = () => {
    const name = `${product.name} design`
    store.setDesigns([{ id: uid(), name, productId, productColor: color, elements, createdAt: new Date().toISOString() }, ...store.designs()])
    setNotice('Design saved to your account.')
  }
  const addToCart = () => {
    store.setCart([...store.cart(), {
      id: uid(), productId, productName: product.name, productColor: color,
      unitPrice: product.price, quantity: qty, elements,
    }])
    go({ page: 'cart' })
  }
  const fonts = useMemo(() => FONTS.filter((f) =>
    (fontCat === 'All' || f.category === fontCat) &&
    f.name.toLowerCase().includes(fontQuery.toLowerCase())), [fontCat, fontQuery])

  const tabBtn = (t: Tab, label: string) => (
    <button key={t} className={tab === t ? 'chip on' : 'chip'} onClick={() => setTab(t)}>{label}</button>
  )
  const slider = (label: string, value: number, min: number, max: number, fn: (n: number) => void) => (
    <div style={{ marginTop: 12 }}>
      <label>{label}: {Math.round(value)}</label>
      <input type="range" min={min} max={max} value={value} style={{ padding: 0 }}
        onChange={(e) => fn(Number(e.target.value))} />
    </div>
  )

  return (
    <div className="wrap" style={{ paddingTop: 34 }}>
      <p className="eyebrow">Design studio</p>
      <h1 style={{ fontSize: 'clamp(30px,4.5vw,46px)', margin: '8px 0 6px' }}>
        Design your {product.name.toLowerCase()} <span className="serif" style={{ color: 'var(--coral-dark)' }}>your way</span>
      </h1>
      <p className="muted" style={{ maxWidth: 640, lineHeight: 1.65 }}>
        Add a photo, logo or words. Drag the product to see it from every side.
        The dashed line shows exactly where your design will print.
      </p>

      <div style={{ display: 'grid', gap: 22, gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', alignItems: 'start', marginTop: 26 }}>
        <section className="card" style={{ padding: 22, position: 'sticky', top: 88 }}>
          <MockupCanvas productId={productId} color={color} elements={elements}
            angle={angle} onAngle={setAngle} zoom={zoom} showPrintGuide />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
            {[['Front', 0], ['Side', 90], ['Back', 180], ['Other side', 270]].map(([label, a]) => (
              <button key={label} className={Math.round(angle) === a ? 'chip on' : 'chip'} onClick={() => setAngle(a as number)}>{label}</button>
            ))}
          </div>
          {slider('Zoom', zoom * 100, 70, 150, (n) => setZoom(n / 100))}
          <p className="muted" style={{ textAlign: 'center', fontSize: 14, margin: '10px 0 0' }}>
            Drag the product to rotate 360 degrees
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 16 }}>
            <button className="btn ghost small" onClick={() => downloadPreview(productId, color, elements, angle, 'png', productId)}>Download PNG</button>
            <button className="btn ghost small" onClick={() => downloadPreview(productId, color, elements, angle, 'jpeg', productId)}>Download JPEG</button>
            <button className="btn ghost small" onClick={undo}>Undo</button>
          </div>
        </section>

        <section className="card" style={{ padding: 22 }}>
          <label>Product color</label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {product.colors.map((c) => (
              <button key={c.hex} title={c.name} onClick={() => setColor(c.hex)}
                style={{ width: 38, height: 38, borderRadius: '50%', background: c.hex, border: color === c.hex ? '3px solid var(--coral)' : '1.5px solid var(--line)' }} />
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '22px 0 16px' }}>
            {tabBtn('text', 'Text')}{tabBtn('fonts', 'Fonts')}{tabBtn('upload', 'Photo')}
            {tabBtn('shapes', 'Shapes')}{tabBtn('templates', 'Templates')}{tabBtn('layers', 'Layers')}
          </div>

          {tab === 'text' && (
            <div>
              <button className="btn coral" onClick={addText}>Add text</button>
              <p className="muted" style={{ lineHeight: 1.6 }}>Tap a layer below or in Layers to edit it. Use the Fonts tab to change its style.</p>
            </div>
          )}
          {tab === 'fonts' && (
            <div>
              <input placeholder="Search fonts" value={fontQuery} onChange={(e) => setFontQuery(e.target.value)} />
              <input placeholder="Preview with your own words" value={previewText}
                onChange={(e) => setPreviewText(e.target.value)} style={{ marginTop: 10 }} />
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '12px 0' }}>
                {['All', ...FONT_CATEGORIES].map((c) => (
                  <button key={c} className={fontCat === c ? 'chip on' : 'chip'} onClick={() => setFontCat(c)}>{c}</button>
                ))}
              </div>
              <div style={{ maxHeight: 340, overflowY: 'auto', display: 'grid', gap: 6 }}>
                {fonts.map((f) => (
                  <button key={f.category + f.name}
                    onClick={() => {
                      if (selected?.kind === 'text') patch(selected.id, { fontFamily: f.stack })
                      else setNotice('Select a text layer first, then tap a font.')
                    }}
                    style={{ textAlign: 'left', background: '#fff', border: '1px solid var(--line)', borderRadius: 12, padding: '10px 14px' }}>
                    <span style={{ fontFamily: f.stack, fontSize: 22 }}>{previewText || f.name}</span>
                    <span className="muted" style={{ display: 'block', fontSize: 12 }}>{f.name} · {f.category}</span>
                  </button>
                ))}
                {!fonts.length && <p className="muted">No font matches that search.</p>}
              </div>
            </div>
          )}
          {tab === 'upload' && (
            <div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
                onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
              <button className="btn coral" onClick={() => fileRef.current?.click()}>Upload photo or logo</button>
              <p className="muted" style={{ lineHeight: 1.6 }}>A clear, bright photo prints best. Logos with a transparent background look cleanest.</p>
            </div>
          )}
          {tab === 'shapes' && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(['circle', 'rounded', 'star', 'heart', 'line'] as ShapeKind[]).map((s) => (
                <button key={s} className="chip" onClick={() => addShape(s)} style={{ textTransform: 'capitalize' }}>{s}</button>
              ))}
            </div>
          )}
          {tab === 'templates' && (
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: 10 }}>
              {TEMPLATES.map((t) => (
                <button key={t.name} className="card" style={{ padding: 16, textAlign: 'left' }}
                  onClick={() => { commit(t.make()); setSelectedId(null) }}>
                  <strong>{t.name}</strong>
                  <span className="muted" style={{ display: 'block', fontSize: 13, marginTop: 4 }}>{t.mood}</span>
                </button>
              ))}
            </div>
          )}
          {tab === 'layers' && (
            <div style={{ display: 'grid', gap: 8 }}>
              {[...elements].reverse().map((el) => (
                <div key={el.id} className="card" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8, borderColor: selectedId === el.id ? 'var(--coral)' : undefined }}>
                  <button onClick={() => setSelectedId(el.id)} style={{ background: 'none', border: 0, textAlign: 'left', flex: 1, fontWeight: selectedId === el.id ? 700 : 500 }}>
                    {el.kind === 'text' ? el.text : el.kind === 'image' ? 'Photo' : `Shape: ${el.shape}`}
                  </button>
                  <button className="chip" onClick={() => moveLayer(el.id, 1)}>Up</button>
                  <button className="chip" onClick={() => moveLayer(el.id, -1)}>Down</button>
                  <button className="chip" onClick={() => { commit(elements.filter((e) => e.id !== el.id)); setSelectedId(null) }}>Delete</button>
                </div>
              ))}
              {!elements.length && <p className="muted">No layers yet. Add text, a photo or a shape.</p>}
            </div>
          )}

          {selected && (
            <div style={{ borderTop: '1px solid var(--line)', marginTop: 22, paddingTop: 18 }}>
              <strong>Selected layer</strong>
              {selected.kind === 'text' && (
                <>
                  <textarea rows={2} value={selected.text ?? ''} style={{ marginTop: 10 }}
                    onChange={(e) => patch(selected.id, { text: e.target.value })} />
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <button className={selected.bold ? 'chip on' : 'chip'} onClick={() => patch(selected.id, { bold: !selected.bold })}>Bold</button>
                    <button className={selected.italic ? 'chip on' : 'chip'} onClick={() => patch(selected.id, { italic: !selected.italic })}>Italic</button>
                    <button className="chip" onClick={() => setTab('fonts')}>Change font</button>
                  </div>
                </>
              )}
              {selected.kind !== 'image' && (
                <div style={{ marginTop: 14 }}>
                  <label>Color</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    {PALETTE.map((c) => (
                      <button key={c} onClick={() => patch(selected.id, { color: c })}
                        style={{ width: 30, height: 30, borderRadius: '50%', background: c, border: selected.color === c ? '3px solid var(--coral)' : '1.5px solid var(--line)' }} />
                    ))}
                    <input type="color" value={selected.color} style={{ width: 46, height: 34, padding: 2 }}
                      onChange={(e) => patch(selected.id, { color: e.target.value })} />
                  </div>
                </div>
              )}
              {slider('Size', selected.size, 3, 110, (n) => patch(selected.id, { size: n }))}
              {slider('Move left and right', selected.x, 0, 100, (n) => patch(selected.id, { x: n }))}
              {slider('Move up and down', selected.y, 0, 100, (n) => patch(selected.id, { y: n }))}
              {slider('Rotate', selected.rotation, -180, 180, (n) => patch(selected.id, { rotation: n }))}
            </div>
          )}

          {notice && <p style={{ background: 'var(--cream)', borderRadius: 12, padding: '12px 14px', lineHeight: 1.55 }}>{notice}</p>}

          <div style={{ borderTop: '1px solid var(--line)', marginTop: 22, paddingTop: 18, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div>
              <div className="price">{taka(product.price * qty)}</div>
              <div className="muted" style={{ fontSize: 13 }}>{product.printSize} · ready in about {product.deliveryDays} days</div>
            </div>
            <Qty value={qty} onChange={setQty} />
            <button className="btn ghost" onClick={saveDesign}>Save design</button>
            <button className="btn coral" onClick={addToCart}>Add to cart</button>
          </div>
        </section>
      </div>
    </div>
  )
}
