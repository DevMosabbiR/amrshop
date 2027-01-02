// AmrShop, designed and built by Dev MosabbiR

// The AmrShop design studio, advanced and easy. Tool rail on the
// left, big true 3D stage in the middle like a printing press table,
// selected layer controls on the right. On phones the tools become a
// bottom bar with sheets. Everything is one or two taps away.
import { Component, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { DesignElement, ProductId, ShapeKind } from '../../lib/shared/types'
import { taka, uid } from '../../lib/shared/types'
import { allProducts, catalogueById } from '../products/registry'
import MockupCanvas from '../mockup-3d/MockupCanvas'
import LazyProduct3D from '../mockup-3d/LazyProduct3D'
import type { CaptureApi, ViewName } from '../mockup-3d/Product3DViewer'
import { downloadPreview } from '../preview-download/download'
import { FONTS, FONT_CATEGORIES } from './fonts/font-library'
import { TEMPLATES } from './templates'
import { removeBackground } from './uploads/background-remove'
import { store } from '../../lib/storage/local-store'
import { Qty } from '../../components/ui/ui'
import { loadStudioFonts } from './fonts/load-fonts'
import type { Route } from '../../components/shop/Header'

const PALETTE = ['#23201d', '#ffffff', '#ff6a3d', '#e8501f', '#c9a45c', '#2e5e4e', '#27354d', '#7a4a7e', '#b03060', '#1f7a8c']
type Tool = 'templates' | 'text' | 'uploads' | 'elements' | 'fonts' | 'colors' | 'layers'
const TOOLS: { id: Tool; label: string; icon: string }[] = [
  { id: 'templates', label: 'Templates', icon: '▦' },
  { id: 'text', label: 'Text', icon: 'T' },
  { id: 'uploads', label: 'Uploads', icon: '⬆' },
  { id: 'elements', label: 'Elements', icon: '♥' },
  { id: 'fonts', label: 'Fonts', icon: 'Aa' },
  { id: 'colors', label: 'Colors', icon: '●' },
  { id: 'layers', label: 'Layers', icon: '☰' },
]
const BUILT_IN = ['mug', 'bottle', 'plate', 'pen']

// If a device cannot run WebGL, the studio stays alive and only the
// 3D canvas shows a plain message instead of a blank page.
class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) {
      return (
        <div style={{ height: 'min(54vh, 520px)', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
          <div>
            <p className="muted">The 3D preview could not start on this device. Your design tools still work, and you can download a preview below.</p>
            <button className="btn primary small" onClick={() => this.setState({ failed: false })}>Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function DesignStudio({ productId, initial, go }: {
  productId: ProductId
  initial?: { color: string; elements: DesignElement[] }
  go: (r: Route) => void
}) {
  useEffect(() => { loadStudioFonts() }, [])
  const product = catalogueById(productId)
  const is3D = BUILT_IN.includes(productId)
  const [color, setColor] = useState(initial?.color || product.colors[0].hex)
  const [elements, setElements] = useState<DesignElement[]>(initial?.elements ?? (productId === 'pen' ? [
    { id: uid(), kind: 'text', text: 'Your name', fontFamily: "'Poppins', sans-serif", size: 30, x: 50, y: 50, rotation: 90, color: '#ffffff' },
  ] : productId === 'bottle' ? [
    // Bottle demo matches the reference and the bottle card:
    // vertical white serif words in two columns, still a
    // removable and replaceable demo design.
    { id: uid(), kind: 'text', text: 'YOUR\nNAME', fontFamily: "'Playfair Display', serif", size: 21, x: 50, y: 50, rotation: -90, color: '#ffffff' },
  ] : [
    { id: uid(), kind: 'text', text: 'Your design', fontFamily: "'Playfair Display', serif", size: 11.5, x: 50, y: 44, rotation: 0, color: productId === 'bottle' ? '#ffffff' : '#23201d' },
    { id: uid(), kind: 'text', text: 'made by you', fontFamily: "'Caveat', cursive", size: 8, x: 50, y: 64, rotation: 0, color: '#666666' },
  ]))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // Demo design: the sample words shown first. They are fully
  // editable and removable. Typing your own words replaces them,
  // and Start blank clears them in one tap.
  const [isDemo, setIsDemo] = useState(!initial)
  const demoIds = useRef<Set<string>>(new Set(!initial ? elements.map((e) => e.id) : []))
  const [demoWords, setDemoWords] = useState('')
  const [tool, setTool] = useState<Tool>('text')
  const [angle, setAngle] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [qty, setQty] = useState(1)
  const [fontQuery, setFontQuery] = useState('')
  const [fontCat, setFontCat] = useState('All')
  const [previewText, setPreviewText] = useState('AmrShop')
  const [notice, setNotice] = useState('')
  const [showGuide, setShowGuide] = useState(true)
  const [autoRotate, setAutoRotate] = useState(false)
  const [viewCommand, setViewCommand] = useState<{ name: ViewName; nonce: number }>({ name: 'reset', nonce: 0 })
  const [bgTarget, setBgTarget] = useState<string | null>(null)
  const [bgTolerance, setBgTolerance] = useState(38)
  const [bgPreview, setBgPreview] = useState('')
  const [bgBusy, setBgBusy] = useState(false)
  const history = useRef<DesignElement[][]>([])
  const future = useRef<DesignElement[][]>([])
  const fileRef = useRef<HTMLInputElement>(null)
  const captureRef = useRef<CaptureApi | null>(null)

  const selected = elements.find((e) => e.id === selectedId) ?? null
  const commit = (next: DesignElement[]) => {
    history.current.push(elements)
    if (history.current.length > 50) history.current.shift()
    future.current = []
    setElements(next)
  }
  const patch = (id: string, part: Partial<DesignElement>) => {
    if (isDemo && demoIds.current.has(id) && part.text !== undefined) {
      // First edit of demo words: the rest of the demo design goes,
      // so no demo text is ever stuck on the product.
      setIsDemo(false)
      setElements((els) => els.filter((e) => e.id === id || !demoIds.current.has(e.id))
        .map((e) => (e.id === id ? { ...e, ...part } : e)))
      return
    }
    setElements((els) => els.map((e) => (e.id === id ? { ...e, ...part } : e)))
  }
  const startBlank = () => {
    commit([])
    setSelectedId(null)
    setIsDemo(false)
    setNotice('Blank product. Add your words, photo or a template.')
  }
  const replaceDemo = () => {
    const words = demoWords.trim()
    if (!words) { setNotice('Type your words first, then tap Replace demo text.'); return }
    const first = elements.find((e) => e.kind === 'text')
    const el: DesignElement = first
      ? { ...first, id: uid(), text: words }
      : { id: uid(), kind: 'text', text: words, fontFamily: "'Playfair Display', serif", size: 12, x: 50, y: 50, rotation: 0, color: productId === 'bottle' || productId === 'pen' ? '#ffffff' : '#23201d' }
    commit([el])
    setSelectedId(el.id)
    setIsDemo(false)
    setNotice('Demo text replaced with your words.')
  }
  const undo = () => {
    const prev = history.current.pop()
    if (prev) { future.current.push(elements); setElements(prev) }
  }
  const redo = () => {
    const next = future.current.pop()
    if (next) { history.current.push(elements); setElements(next) }
  }
  const addText = (preset?: Partial<DesignElement>) => {
    const el: DesignElement = {
      id: uid(), kind: 'text', text: 'New text', fontFamily: "'Poppins', sans-serif",
      size: 13, x: 50, y: 50, rotation: 0,
      color: productId === 'bottle' || productId === 'pen' ? '#ffffff' : '#23201d', ...preset,
    }
    commit([...(isDemo ? [] : elements), el]); setSelectedId(el.id); setIsDemo(false)
  }
  const addShape = (shape: ShapeKind) => {
    const el: DesignElement = { id: uid(), kind: 'shape', shape, size: 26, x: 50, y: 50, rotation: 0, color: '#ff6a3d' }
    commit([...(isDemo ? [] : elements), el]); setSelectedId(el.id); setIsDemo(false)
  }
  const onUpload = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const el: DesignElement = { id: uid(), kind: 'image', src: String(reader.result), size: 62, x: 50, y: 50, rotation: 0, color: '#000000' }
      commit([...(isDemo ? [] : elements), el]); setSelectedId(el.id); setIsDemo(false)
      setBgTarget(el.id); setBgPreview('')
      setNotice('Photo added. Tap Preview removal below to remove its background.')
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
  const duplicate = (el: DesignElement) => {
    const copy = { ...el, id: uid(), x: Math.min(92, el.x + 6), y: Math.min(92, el.y + 6) }
    commit([...elements, copy]); setSelectedId(copy.id)
  }
  const saveDesign = () => {
    store.setDesigns([{ id: uid(), name: `${product.name} design`, productId, productColor: color, elements, createdAt: new Date().toISOString() }, ...store.designs()])
    setNotice('Design saved to your account.')
  }
  const addToCart = () => {
    store.setCart([...store.cart(), {
      id: uid(), productId, productName: product.name, productColor: color,
      unitPrice: product.price, quantity: qty, elements,
    }])
    go({ page: 'cart' })
  }
  const download = (format: 'png' | 'jpeg') => {
    const url = is3D ? captureRef.current?.capture(format) : null
    if (url) {
      const a = document.createElement('a')
      a.href = url
      a.download = `${productId}-3d-preview.${format === 'png' ? 'png' : 'jpg'}`
      a.click()
      setNotice('Your 3D preview is downloading.')
    } else {
      downloadPreview(productId, color, elements, angle, format, productId)
    }
  }
  const runBgRemove = async (whiteOnly: boolean) => {
    const el = elements.find((e) => e.id === bgTarget)
    if (!el?.src) return
    setBgBusy(true)
    try {
      setBgPreview(await removeBackground(el.src, { tolerance: bgTolerance, whiteOnly }))
    } finally { setBgBusy(false) }
  }
  const applyBgRemove = () => {
    if (!bgTarget || !bgPreview) return
    commit(elements.map((e) => (e.id === bgTarget ? { ...e, src: bgPreview } : e)))
    setBgPreview(''); setBgTarget(null)
    setNotice('Background removed. Only your subject will print now.')
  }
  const fonts = useMemo(() => FONTS.filter((f) =>
    (fontCat === 'All' || f.category === fontCat) &&
    f.name.toLowerCase().includes(fontQuery.toLowerCase())), [fontCat, fontQuery])
  const imageLayers = elements.filter((e) => e.kind === 'image')

  const slider = (label: string, value: number, min: number, max: number, fn: (n: number) => void) => (
    <div style={{ marginTop: 12 }}>
      <label>{label}: {Math.round(value)}</label>
      <input type="range" min={min} max={max} value={value} style={{ padding: 0 }}
        onChange={(e) => fn(Number(e.target.value))} />
    </div>
  )
  const viewBtn = (name: ViewName, label: string) => (
    <button key={name} className="chip" onClick={() => setViewCommand({ name, nonce: Date.now() })}>{label}</button>
  )

  const panel = (
    <div className="studio-panel">
      {tool === 'templates' && (
        <div>
          <h3 className="studio-panel-title">Ready templates</h3>
          <p className="muted">Tap one, change the words, make it yours.</p>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {TEMPLATES.map((t) => (
              <button key={t.name} className="card" style={{ padding: 16, textAlign: 'left' }}
                onClick={() => { commit(t.make()); setSelectedId(null); setIsDemo(false) }}>
                <strong>{t.name}</strong>
                <span className="muted" style={{ display: 'block', fontSize: 13, marginTop: 4 }}>{t.mood}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {tool === 'text' && (
        <div>
          <h3 className="studio-panel-title">Add words</h3>
          {isDemo && (
            <div className="demo-box">
              <strong>Demo text is on the product</strong>
              <p>Type your words and the demo text is replaced. Or clear it and start blank.</p>
              <input placeholder="Your words, for example Happy Birthday Rafi" value={demoWords}
                onChange={(e) => setDemoWords(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && replaceDemo()} />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                <button className="btn primary small" onClick={replaceDemo}>Replace demo text</button>
                <button className="btn ghost small" onClick={startBlank}>Remove demo design</button>
              </div>
            </div>
          )}
          <div style={{ display: 'grid', gap: 10 }}>
            <button className="btn primary" style={{ justifyContent: 'center' }} onClick={() => addText({ text: 'Your headline', size: 13.5, bold: true })}>Add a heading</button>
            <button className="btn ghost" style={{ justifyContent: 'center' }} onClick={() => addText()}>Add body text</button>
            <button className="btn ghost" style={{ justifyContent: 'center', fontFamily: "'Caveat', cursive", fontSize: 20 }}
              onClick={() => addText({ text: 'with love', fontFamily: "'Caveat', cursive", size: 14, color: '#ff6a3d' })}>Add handwriting</button>
          </div>
          <p className="muted" style={{ lineHeight: 1.65 }}>Select any words on the product, then style them on the right. Fonts live in the Fonts tool.</p>
        </div>
      )}
      {tool === 'uploads' && (
        <div>
          <h3 className="studio-panel-title">Your photos and logos</h3>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
            onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
          <button className="btn primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => fileRef.current?.click()}>
            Upload photo or logo
          </button>
          <div className="bg-remove-card">
            <strong>Remove background</strong>
            <p>Upload a photo or logo, then remove its background here so only your subject prints on the product. No white box, no messy edges.</p>
            <button className="btn ghost small" onClick={() => fileRef.current?.click()}>
              Upload and remove background
            </button>
          </div>
          <p className="muted" style={{ lineHeight: 1.65 }}>A clear, bright picture prints best.</p>
          <div style={{ display: 'grid', gap: 10 }}>
            {imageLayers.map((el) => (
              <div key={el.id} className="card" style={{ padding: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
                <img src={el.src} alt="" style={{ width: 54, height: 54, objectFit: 'contain', borderRadius: 10, background: 'repeating-conic-gradient(#eee 0% 25%, #fff 0% 50%) 0 0/14px 14px' }} />
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 14 }}>Uploaded picture</strong>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                    <button className="chip" onClick={() => { setBgTarget(el.id); setBgPreview(''); setSelectedId(el.id) }}>Remove background</button>
                    <button className="chip" onClick={() => setSelectedId(el.id)}>Select</button>
                  </div>
                </div>
              </div>
            ))}
            {!imageLayers.length && <p className="muted">Nothing uploaded yet.</p>}
          </div>
          {bgTarget && (
            <div className="card" style={{ padding: 16, marginTop: 14, background: 'var(--cream)' }}>
              <strong>Background remover</strong>
              {slider('Strength', bgTolerance, 0, 100, setBgTolerance)}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button className="btn primary small" disabled={bgBusy} onClick={() => runBgRemove(false)}>
                  {bgBusy ? 'Removing' : 'Preview removal'}
                </button>
                <button className="btn ghost small" disabled={bgBusy} onClick={() => runBgRemove(true)}>Remove white only</button>
              </div>
              {bgPreview && (
                <>
                  <img src={bgPreview} alt="Background removed preview"
                    style={{ width: '100%', maxHeight: 240, objectFit: 'contain', borderRadius: 12, marginTop: 14, background: 'repeating-conic-gradient(#ddd 0% 25%, #fff 0% 50%) 0 0/18px 18px' }} />
                  <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <button className="btn primary small" onClick={applyBgRemove}>Use this cutout</button>
                    <button className="btn ghost small" onClick={() => setBgPreview('')}>Try again</button>
                  </div>
                </>
              )}
              <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
                Works best when the picture background is one plain color. Raise Strength if bits remain, lower it if the subject fades.
              </p>
            </div>
          )}
        </div>
      )}
      {tool === 'elements' && (
        <div>
          <h3 className="studio-panel-title">Shapes and stickers</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {([['heart', '♥'], ['star', '★'], ['circle', '●'], ['rounded', '▭'], ['line', '―']] as [ShapeKind, string][]).map(([s, icon]) => (
              <button key={s} className="card" style={{ padding: '18px 6px', textAlign: 'center' }} onClick={() => addShape(s)}>
                <span style={{ fontSize: 30, color: 'var(--coral)', display: 'block' }}>{icon}</span>
                <span style={{ fontSize: 13, textTransform: 'capitalize' }}>{s}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {tool === 'fonts' && (
        <div>
          <h3 className="studio-panel-title">Free font library</h3>
          <input placeholder="Search fonts" value={fontQuery} onChange={(e) => setFontQuery(e.target.value)} />
          <input placeholder="Preview with your own words" value={previewText}
            onChange={(e) => setPreviewText(e.target.value)} style={{ marginTop: 10 }} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '12px 0' }}>
            {['All', ...FONT_CATEGORIES].map((c) => (
              <button key={c} className={fontCat === c ? 'chip on' : 'chip'} onClick={() => setFontCat(c)}>{c}</button>
            ))}
          </div>
          <div style={{ maxHeight: 430, overflowY: 'auto', display: 'grid', gap: 6 }}>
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
      {tool === 'colors' && (
        <div>
          <h3 className="studio-panel-title">Product color</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {product.colors.map((c) => (
              <button key={c.hex} title={c.name} onClick={() => setColor(c.hex)}
                style={{ width: 46, height: 46, borderRadius: '50%', background: c.hex, border: color === c.hex ? '3px solid var(--coral)' : '1.5px solid var(--line)' }} />
            ))}
          </div>
          <p className="muted" style={{ lineHeight: 1.65 }}>
            {product.colors.find((c) => c.hex === color)?.name} finish, glossy like the real product under studio light.
          </p>
          {selected && selected.kind !== 'image' && (
            <>
              <h3 className="studio-panel-title" style={{ marginTop: 20 }}>Selected layer color</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {PALETTE.map((c) => (
                  <button key={c} onClick={() => patch(selected.id, { color: c })}
                    style={{ width: 34, height: 34, borderRadius: '50%', background: c, border: selected.color === c ? '3px solid var(--coral)' : '1.5px solid var(--line)' }} />
                ))}
                <input type="color" value={selected.color} style={{ width: 52, height: 38, padding: 2 }}
                  onChange={(e) => patch(selected.id, { color: e.target.value })} />
              </div>
            </>
          )}
        </div>
      )}
      {tool === 'layers' && (
        <div>
          <h3 className="studio-panel-title">Layers</h3>
          <div style={{ display: 'grid', gap: 8 }}>
            {[...elements].reverse().map((el) => (
              <div key={el.id} className="card" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 6, borderColor: selectedId === el.id ? 'var(--coral)' : undefined }}>
                <button onClick={() => setSelectedId(el.id)} style={{ background: 'none', border: 0, textAlign: 'left', flex: 1, fontWeight: selectedId === el.id ? 700 : 500, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {el.kind === 'text' ? el.text : el.kind === 'image' ? 'Photo' : `Shape: ${el.shape}`}
                </button>
                <button className="chip" title="Bring forward" onClick={() => moveLayer(el.id, 1)}>↑</button>
                <button className="chip" title="Send backward" onClick={() => moveLayer(el.id, -1)}>↓</button>
                <button className="chip" title="Duplicate" onClick={() => duplicate(el)}>⧉</button>
                <button className="chip" title="Delete" onClick={() => { commit(elements.filter((e) => e.id !== el.id)); setSelectedId(null) }}>✕</button>
              </div>
            ))}
            {!elements.length && <p className="muted">No layers yet. Add text, a photo or a shape.</p>}
          </div>
        </div>
      )}
    </div>
  )

  const inspector = (
    <aside className="studio-inspector">
      <strong>Selected layer</strong>
      {!selected && <p className="muted" style={{ lineHeight: 1.65 }}>Tap a layer in Layers, or add something new from the tools. Its controls will appear here.</p>}
      {selected && (
        <div>
          {selected.kind === 'text' && (
            <>
              <label style={{ marginTop: 12 }}>Your words{isDemo && demoIds.current.has(selected.id) ? ' (typing replaces the demo text)' : ''}</label>
              <textarea rows={2} value={selected.text ?? ''}
                onFocus={(e) => { if (isDemo && demoIds.current.has(selected.id)) e.target.select() }}
                onChange={(e) => patch(selected.id, { text: e.target.value })} />
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                <button className={selected.bold ? 'chip on' : 'chip'} onClick={() => patch(selected.id, { bold: !selected.bold })}>Bold</button>
                <button className={selected.italic ? 'chip on' : 'chip'} onClick={() => patch(selected.id, { italic: !selected.italic })}>Italic</button>
                {(['left', 'center', 'right'] as const).map((a) => (
                  <button key={a} className={(selected.align ?? 'center') === a ? 'chip on' : 'chip'}
                    onClick={() => patch(selected.id, { align: a })} style={{ textTransform: 'capitalize' }}>{a}</button>
                ))}
                <button className="chip" onClick={() => setTool('fonts')}>Font</button>
              </div>
            </>
          )}
          {selected.kind === 'image' && (
            <button className="chip" style={{ marginTop: 12 }}
              onClick={() => { setTool('uploads'); setBgTarget(selected.id); setBgPreview('') }}>
              Remove background
            </button>
          )}
          {selected.kind !== 'image' && (
            <div style={{ marginTop: 14 }}>
              <label>Color</label>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
                {PALETTE.map((c) => (
                  <button key={c} onClick={() => patch(selected.id, { color: c })}
                    style={{ width: 29, height: 29, borderRadius: '50%', background: c, border: selected.color === c ? '3px solid var(--coral)' : '1.5px solid var(--line)' }} />
                ))}
                <input type="color" value={selected.color} style={{ width: 44, height: 32, padding: 2 }}
                  onChange={(e) => patch(selected.id, { color: e.target.value })} />
              </div>
            </div>
          )}
          {slider('Size', selected.size, 3, 110, (n) => patch(selected.id, { size: n }))}
          {slider('Move left and right', selected.x, 0, 100, (n) => patch(selected.id, { x: n }))}
          {slider('Move up and down', selected.y, 0, 100, (n) => patch(selected.id, { y: n }))}
          {slider('Rotate', selected.rotation, -180, 180, (n) => patch(selected.id, { rotation: n }))}
          {slider('Opacity', (selected.opacity ?? 1) * 100, 10, 100, (n) => patch(selected.id, { opacity: n / 100 }))}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 16 }}>
            <button className="chip" onClick={() => duplicate(selected)}>Duplicate</button>
            <button className="chip" onClick={() => moveLayer(selected.id, 1)}>Bring forward</button>
            <button className="chip" onClick={() => moveLayer(selected.id, -1)}>Send backward</button>
            <button className="chip" onClick={() => { commit(elements.filter((e) => e.id !== selected.id)); setSelectedId(null) }}>Delete</button>
          </div>
        </div>
      )}
      <div style={{ borderTop: '1px solid var(--line)', marginTop: 20, paddingTop: 16 }}>
        <div className="price">{taka(product.price * qty)}</div>
        <div className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>{product.printSize} · ready in about {product.deliveryDays} days</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
          <Qty value={qty} onChange={setQty} />
          <button className="btn ghost small" onClick={saveDesign}>Save design</button>
        </div>
        <button className="btn primary" style={{ width: '100%', justifyContent: 'center', marginTop: 14 }} onClick={addToCart}>
          Add to cart
        </button>
      </div>
    </aside>
  )

  return (
    <main className="studio-shell">
      <div className="studio-topbar">
        <div style={{ minWidth: 0 }}>
          <p className="eyebrow" style={{ margin: 0 }}>Print studio</p>
          <strong style={{ fontSize: 18, whiteSpace: 'nowrap' }}>{product.name}</strong>
        </div>
        <div className="studio-switcher" aria-label="Switch product">
          {allProducts().map((prod) => (
            <button key={prod.id} className={prod.id === productId ? 'chip on' : 'chip'}
              onClick={() => prod.id !== productId && go({ page: 'design', id: prod.id })}>
              {prod.name.replace('Ceramic ', '').replace('Steel ', '').replace('Metal ', '')}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="chip" onClick={undo} title="Undo">↩ Undo</button>
          <button className="chip" onClick={redo} title="Redo">↪ Redo</button>
          <button className={showGuide ? 'chip on' : 'chip'} onClick={() => setShowGuide(!showGuide)}>Print area</button>
          <button className={autoRotate ? 'chip on' : 'chip'} onClick={() => setAutoRotate(!autoRotate)}>Spin</button>
          <button className="chip" onClick={() => download('png')}>PNG</button>
          <button className="chip" onClick={() => download('jpeg')}>JPEG</button>
        </div>
      </div>

      <div className="studio-layout">
        <nav className="studio-rail" aria-label="Design tools">
          {TOOLS.map((t) => (
            <button key={t.id} className={tool === t.id ? 'studio-rail-btn on' : 'studio-rail-btn'} onClick={() => setTool(t.id)}>
              <span className="studio-rail-icon">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        {panel}

        <section className="studio-stage">
          {isDemo && (
            <div className="demo-banner">
              <span><strong>Demo design.</strong> Type your words in the Text tool and it is replaced.</span>
              <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="chip" onClick={() => setTool('text')}>Replace demo text</button>
                <button className="chip" onClick={startBlank}>Start blank</button>
              </span>
            </div>
          )}
          <div className="preview-stage">
            <span className="preview-badge">3D preview · 360 degrees</span>
            {is3D ? (
              <PreviewBoundary>
                <LazyProduct3D productId={productId} color={color} elements={elements}
                  showGuide={showGuide} autoRotate={autoRotate} viewCommand={viewCommand}
                  captureRef={captureRef} height="min(54vh, 520px)" />
              </PreviewBoundary>
            ) : (
              <MockupCanvas productId={productId} color={color} elements={elements}
                angle={angle} onAngle={setAngle} zoom={zoom} showPrintGuide={showGuide} />
            )}
            {is3D && (
              <div className="view-controls">
                {viewBtn('front', 'Front')}{viewBtn('left', 'Left')}{viewBtn('right', 'Right')}
                {viewBtn('back', 'Back')}{viewBtn('top', 'Top')}
                {viewBtn('zoomIn', 'Zoom in')}{viewBtn('zoomOut', 'Zoom out')}
                {viewBtn('reset', 'Reset view')}
              </div>
            )}
          </div>
          {is3D ? null : (
            <>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginTop: 12 }}>
                {[['Front', 0], ['Side', 90], ['Back', 180], ['Other side', 270]].map(([label, a]) => (
                  <button key={label} className={Math.round(angle) === a ? 'chip on' : 'chip'} onClick={() => setAngle(a as number)}>{label}</button>
                ))}
              </div>
              {slider('Zoom', zoom * 100, 70, 150, (n) => setZoom(n / 100))}
            </>
          )}
          <p className="muted" style={{ textAlign: 'center', fontSize: 14, margin: '10px 0 0' }}>
            Drag to turn 360 degrees. Scroll or pinch to zoom. Right drag or two fingers to move it around.
          </p>
          {notice && <p style={{ background: 'var(--cream)', borderRadius: 12, padding: '12px 14px', lineHeight: 1.55, maxWidth: 620, margin: '14px auto 0' }}>{notice}</p>}
        </section>

        {inspector}
      </div>
    </main>
  )
}
