// AmrShop, designed and built by Dev MosabbiR

// Background remover for uploaded photos and logos. It floods inward
// from the picture edges, so only background connected to the border
// is removed and the subject stays whole. Tolerance controls how
// close a color must be to the edge color. Edges are feathered so
// the cutout sits cleanly on the product. Best on plain backgrounds,
// which is how most logos and product photos arrive.
export interface RemoveOptions {
  tolerance: number // 0 to 100
  whiteOnly?: boolean
}

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export async function removeBackground(src: string, opts: RemoveOptions): Promise<string> {
  const img = await load(src)
  const scale = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight))
  const w = Math.max(2, Math.round(img.naturalWidth * scale))
  const h = Math.max(2, Math.round(img.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return src
  ctx.drawImage(img, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h)
  const px = data.data

  // Edge color: average of the four corners, or pure white for the
  // quick white removal.
  let br = 255, bg = 255, bb = 255
  if (!opts.whiteOnly) {
    const corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + w - 1) * 4]
    br = bg = bb = 0
    corners.forEach((i) => { br += px[i] / 4; bg += px[i + 1] / 4; bb += px[i + 2] / 4 })
  }
  const tol = 12 + opts.tolerance * 2.1
  const feather = 46
  const dist = (i: number) => {
    const dr = px[i] - br, dg = px[i + 1] - bg, db = px[i + 2] - bb
    return Math.sqrt(dr * dr + dg * dg + db * db)
  }
  const seen = new Uint8Array(w * h)
  const queue: number[] = []
  const push = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return
    const idx = y * w + x
    if (seen[idx]) return
    if (dist(idx * 4) > tol + feather) return
    seen[idx] = 1
    queue.push(idx)
  }
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1) }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y) }
  while (queue.length) {
    const idx = queue.pop() as number
    const x = idx % w, y = Math.floor(idx / w)
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1)
  }
  for (let idx = 0; idx < w * h; idx++) {
    if (!seen[idx]) continue
    const d = dist(idx * 4)
    const keep = Math.max(0, Math.min(1, (d - tol) / feather))
    px[idx * 4 + 3] = Math.round(px[idx * 4 + 3] * keep)
  }
  ctx.putImageData(data, 0, 0)
  return canvas.toDataURL('image/png')
}
