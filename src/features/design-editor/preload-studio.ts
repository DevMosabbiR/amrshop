// AmrShop, designed and built by Dev MosabbiR

// Warm up the studio code before the customer taps Personalise.
// The studio and the 3D viewer stay in their own lazy chunks, so
// shop pages never download them until a design button is near.
type StudioModule = typeof import('./DesignStudio')
type ViewerModule = typeof import('../mockup-3d/Product3DViewer')

let studioPromise: Promise<StudioModule> | null = null
let viewerPromise: Promise<ViewerModule> | null = null

export function loadDesignStudio(): Promise<StudioModule> {
  if (!studioPromise) {
    studioPromise = import('./DesignStudio').catch((error) => {
      studioPromise = null
      throw error
    })
  }
  return studioPromise
}

export function loadProduct3DViewer(): Promise<ViewerModule> {
  if (!viewerPromise) {
    viewerPromise = import('../mockup-3d/Product3DViewer').catch((error) => {
      viewerPromise = null
      throw error
    })
  }
  return viewerPromise
}

export function preloadStudio() {
  void loadDesignStudio().catch(() => undefined)
  void loadProduct3DViewer().catch(() => undefined)
  // Fonts load through a plain stylesheet link, so they can warm up
  // early and can never block the studio from opening.
  void import('./fonts/load-fonts')
    .then((m) => m.loadStudioFonts())
    .catch(() => undefined)
}

export const preloadStudioProps = {
  onMouseEnter: preloadStudio,
  onFocus: preloadStudio,
  onTouchStart: preloadStudio,
}
