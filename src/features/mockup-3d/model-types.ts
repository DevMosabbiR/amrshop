// AmrShop, designed and built by Dev MosabbiR

// Shared shape every true 3D product model returns to the viewer.
// The whole product group rotates by hand. The design texture sits on
// its own surface mesh, so print wraps the real form like a render.
import * as THREE from 'three'

export interface ProductModel {
  group: THREE.Group
  designMesh: THREE.Mesh
  colorMaterials: THREE.MeshPhysicalMaterial[]
  centerY: number
  cameraDistance: number
  // Optional shelf framing and opening angle, so tall products like
  // the reference bottle fill the card like a product photo.
  cardCameraDistance?: number
  initialX?: number
  groundY: number
}

// Subtle procedural surface grain, so glaze and powder coat catch
// light like a real product instead of flat plastic.
function grainTexture(scale: number, contrast: number) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  let seed = 42
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (rand() - 0.5) * contrast
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(scale, scale)
  return tex
}
let ceramicGrain: THREE.Texture | null = null
let powderGrain: THREE.Texture | null = null
let brushedGrain: THREE.Texture | null = null

export function ceramic(color: string) {
  ceramicGrain ??= grainTexture(6, 26)
  return new THREE.MeshPhysicalMaterial({
    color: color.toLowerCase() === '#ffffff' ? '#f7f2e9' : color,
    roughness: 0.16, roughnessMap: ceramicGrain, bumpMap: ceramicGrain, bumpScale: 0.15,
    metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08,
    envMapIntensity: 1.0, side: THREE.DoubleSide,
    specularIntensity: 1.1,
  })
}
export function matteMetal(color: string) {
  powderGrain ??= grainTexture(14, 90)
  return new THREE.MeshPhysicalMaterial({
    color, roughness: 0.48, roughnessMap: powderGrain,
    bumpMap: powderGrain, bumpScale: 0.6,
    metalness: 0.35, clearcoat: 0.25, clearcoatRoughness: 0.42,
    envMapIntensity: 1.05,
  })
}
export function glossyMetal(color: string) {
  brushedGrain ??= grainTexture(24, 60)
  return new THREE.MeshPhysicalMaterial({
    color, roughness: 0.2, roughnessMap: brushedGrain,
    metalness: 0.85, clearcoat: 0.7, clearcoatRoughness: 0.16,
    envMapIntensity: 1.35, anisotropy: 0.6,
  })
}
export function coffeeSurface() {
  return new THREE.MeshPhysicalMaterial({
    color: '#2b1608', roughness: 0.08, metalness: 0, clearcoat: 1,
    clearcoatRoughness: 0.05, envMapIntensity: 1.2,
  })
}
export function shadowed<T extends THREE.Mesh>(mesh: T): T {
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}
export function designMaterial(texture: THREE.Texture) {
  return new THREE.MeshPhysicalMaterial({
    map: texture, transparent: true, roughness: 0.34, metalness: 0,
    clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.4,
    polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false,
  })
}
