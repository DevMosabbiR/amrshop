// AmrShop, designed and built by Dev MosabbiR

// True 3D product viewer, Blender render feel. Glossy physical
// materials, studio environment light, soft shadow and hand control:
// drag to rotate the WHOLE product, scroll or pinch to zoom. The
// design lives on the product surface and turns with it.
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { DesignElement, ProductId } from '../../lib/shared/types'
import { makeDesignTexture } from './design-texture'
import type { ProductModel } from './model-types'
import { buildMug } from '../products/mug/model3d'
import { buildBottle } from '../products/bottle/model3d'
import { buildPlate } from '../products/plate/model3d'
import { buildPen } from '../products/pen/model3d'

export type ViewName = 'front' | 'back' | 'left' | 'right' | 'top' | 'reset' | 'zoomIn' | 'zoomOut'
export interface CaptureApi {
  capture: (format: 'png' | 'jpeg') => string | null
}

interface Props {
  productId: ProductId
  color: string
  elements: DesignElement[]
  showGuide?: boolean
  autoRotate?: boolean
  viewCommand?: { name: ViewName; nonce: number }
  captureRef?: React.MutableRefObject<CaptureApi | null>
  height?: number | string
  label?: string
  // Card variant: shelf tuned. Lower pixel ratio, no zoom trapping
  // page scroll, vertical touch swipe still scrolls the page.
  variant?: 'stage' | 'card'
}

const BUILDERS: Record<string, (color: string, tex: THREE.Texture) => ProductModel> = {
  mug: buildMug, bottle: buildBottle, plate: buildPlate, pen: buildPen,
}

export default function Product3DViewer(p: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    controls: OrbitControls
    model: ProductModel
    texture: THREE.CanvasTexture
    raf: number
    visible: boolean
    disposed: boolean
  } | null>(null)
  const propsRef = useRef(p)
  propsRef.current = p

  // Scene setup once per product.
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const isCard = p.variant === 'card'
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !isCard })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isCard ? 1.5 : 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.06
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.touchAction = isCard ? 'pan-y' : 'none'
    renderer.domElement.style.cursor = 'grab'
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.85

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
    // Daylight from the left, like Dev's reference photo session:
    // a soft vertical highlight on the left third of the product.
    const key = new THREE.DirectionalLight(0xfff4e2, 2.4)
    key.position.set(-3.2, 7, 3.6)
    key.castShadow = true
    key.shadow.mapSize.set(isCard ? 1024 : 2048, isCard ? 1024 : 2048)
    key.shadow.radius = 9
    key.shadow.bias = -0.0004
    scene.add(key)
    const fill = new THREE.PointLight(0xffe4c4, 12, 30)
    fill.position.set(4, 2.5, 5)
    scene.add(fill)
    const rim = new THREE.DirectionalLight(0xdfeaff, 1.1)
    rim.position.set(-5, 3, -4)
    scene.add(rim)
    scene.add(new THREE.HemisphereLight(0xfff6ea, 0x8a6a4a, 0.5))

    const texture = makeDesignTexture(p.productId, propsRef.current.elements, !!propsRef.current.showGuide, () => refreshTexture())
    const model = (BUILDERS[p.productId] ?? buildMug)(propsRef.current.color, texture)
    scene.add(model.group)
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(4.2, 64),
      new THREE.ShadowMaterial({ opacity: 0.09 }),
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.y = model.groundY + 0.001
    ground.receiveShadow = true
    scene.add(ground)
    // Soft contact shadow, like a product photo on a table.
    const shadowCanvas = document.createElement('canvas')
    shadowCanvas.width = shadowCanvas.height = 256
    const sctx = shadowCanvas.getContext('2d')!
    const grad = sctx.createRadialGradient(128, 128, 10, 128, 128, 128)
    grad.addColorStop(0, 'rgba(60,38,20,0.42)')
    grad.addColorStop(0.55, 'rgba(60,38,20,0.18)')
    grad.addColorStop(1, 'rgba(60,38,20,0)')
    sctx.fillStyle = grad
    sctx.fillRect(0, 0, 256, 256)
    const contact = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false }),
    )
    contact.rotation.x = -Math.PI / 2
    contact.position.y = model.groundY + 0.002
    scene.add(contact)

    camera.position.set(
      model.initialX ?? 0.9,
      model.centerY + (model.initialX !== undefined ? 0.55 : 1.15),
      (isCard && model.cardCameraDistance ? model.cardCameraDistance : model.cameraDistance) * (isCard ? 1.42 : 1.16),
    )
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, model.centerY, 0)
    controls.enableDamping = true
    controls.dampingFactor = 0.07
    // Preview only 3D: rotate every direction, zoom and pan.
    controls.enablePan = !isCard
    controls.screenSpacePanning = true
    controls.panSpeed = 0.8
    controls.enableZoom = !isCard
    controls.zoomSpeed = 0.9
    controls.rotateSpeed = 0.9
    controls.minDistance = 2.4
    controls.maxDistance = 10
    controls.autoRotate = !!propsRef.current.autoRotate
    controls.autoRotateSpeed = isCard ? 1.1 : 2.2
    // OrbitControls forces touch-action none; cards give vertical
    // swipes back to page scroll, horizontal drag still rotates.
    renderer.domElement.style.touchAction = isCard ? 'pan-y' : 'none'
    // Gentle idle spin pauses the moment a hand grabs the product,
    // then resumes after a short rest.
    let idleTimer = 0
    const onGrab = () => { controls.autoRotate = false; window.clearTimeout(idleTimer) }
    const onRelease = () => {
      window.clearTimeout(idleTimer)
      if (propsRef.current.autoRotate) {
        idleTimer = window.setTimeout(() => { controls.autoRotate = true }, 2600)
      }
    }
    controls.addEventListener('start', onGrab)
    controls.addEventListener('end', onRelease)

    const state = { renderer, scene, camera, controls, model, texture, raf: 0, visible: true, disposed: false }
    stateRef.current = state

    function refreshTexture() {
      const s = stateRef.current
      if (!s || s.disposed) return
      const next = makeDesignTexture(p.productId, propsRef.current.elements, !!propsRef.current.showGuide, () => refreshTexture())
      const mat = s.model.designMesh.material as THREE.MeshPhysicalMaterial
      mat.map = next
      mat.needsUpdate = true
      s.texture.dispose()
      s.texture = next
    }
    ;(state as unknown as { refreshTexture: () => void }).refreshTexture = refreshTexture

    const resize = () => {
      const w = mount.clientWidth || 600
      const h = mount.clientHeight || 520
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(mount)
    const io = new IntersectionObserver((entries) => { state.visible = entries[0].isIntersecting })
    io.observe(mount)

    const loop = () => {
      state.raf = requestAnimationFrame(loop)
      if (!state.visible) return
      controls.update()
      renderer.render(scene, camera)
    }
    loop()

    if (p.captureRef) {
      p.captureRef.current = {
        capture: (format) => {
          const s = stateRef.current
          if (!s) return null
          const w = 1400, h = 1600
          const prevW = mount.clientWidth, prevH = mount.clientHeight
          s.renderer.setSize(w, h, false)
          s.camera.aspect = w / h
          s.camera.updateProjectionMatrix()
          // Warm studio backdrop baked into the download.
          const bg = new THREE.Color('#ffffff')
          s.scene.background = bg
          s.controls.update()
          s.renderer.render(s.scene, s.camera)
          const url = s.renderer.domElement.toDataURL(`image/${format}`, 0.95)
          s.scene.background = null
          s.renderer.setSize(prevW, prevH, false)
          s.camera.aspect = prevW / prevH
          s.camera.updateProjectionMatrix()
          return url
        },
      }
    }

    return () => {
      state.disposed = true
      cancelAnimationFrame(state.raf)
      window.clearTimeout(idleTimer)
      controls.removeEventListener('start', onGrab)
      controls.removeEventListener('end', onRelease)
      ro.disconnect(); io.disconnect()
      controls.dispose()
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose()
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          mats.forEach((m) => m.dispose())
        }
      })
      state.texture.dispose()
      pmrem.dispose()
      renderer.dispose()
      mount.removeChild(renderer.domElement)
      stateRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.productId])

  // Live design texture and color updates.
  useEffect(() => {
    const s = stateRef.current as unknown as { refreshTexture?: () => void } | null
    s?.refreshTexture?.()
  }, [p.elements, p.showGuide])
  useEffect(() => {
    const s = stateRef.current
    if (s) s.model.colorMaterials.forEach((m) => m.color.set(p.color))
  }, [p.color])
  useEffect(() => {
    const s = stateRef.current
    if (s && p.variant !== 'card') s.controls.autoRotate = !!p.autoRotate
  }, [p.autoRotate, p.variant])

  // Smooth camera moves for view buttons.
  useEffect(() => {
    const s = stateRef.current
    if (!s || !p.viewCommand) return
    const d = s.model.cameraDistance
    const cy = s.model.centerY
    if (p.viewCommand.name === 'zoomIn' || p.viewCommand.name === 'zoomOut') {
      const factor = p.viewCommand.name === 'zoomIn' ? 0.72 : 1.38
      const offset = s.camera.position.clone().sub(s.controls.target)
      const len = Math.min(10, Math.max(2.4, offset.length() * factor))
      s.camera.position.copy(s.controls.target).add(offset.setLength(len))
      return
    }
    if (p.viewCommand.name === 'reset') s.controls.target.set(0, cy, 0)
    const targets: Record<ViewName, [number, number, number]> = {
      front: [0, cy + 0.55, d],
      back: [0, cy + 0.55, -d],
      left: [-d, cy + 0.55, 0],
      right: [d, cy + 0.55, 0],
      top: [0.01, cy + d, 0.9],
      reset: [0.9, cy + 1.15, d * 1.16],
      zoomIn: [0, cy, d], zoomOut: [0, cy, d],
    }
    const [tx, ty, tz] = targets[p.viewCommand.name]
    const from = s.camera.position.clone()
    const to = new THREE.Vector3(tx, ty, tz)
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 650)
      const e = 1 - Math.pow(1 - t, 3)
      s.camera.position.lerpVectors(from, to, e)
      if (t < 1 && !s.disposed) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [p.viewCommand])

  return (
    <div
      className={`scene-stage scene-${p.productId}`}
      style={{ width: '100%', height: p.height ?? 540, position: 'relative' }}
    >
      <div className="scene-backdrop" aria-hidden="true" />
      <div
        ref={mountRef}
        role="img"
        aria-label={p.label ?? 'True 3D product preview. Drag to rotate the whole product.'}
        style={{ position: 'absolute', inset: 0 }}
      />
    </div>
  )
}
