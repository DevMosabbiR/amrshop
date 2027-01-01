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
  groundY: number
}

export function ceramic(color: string) {
  return new THREE.MeshPhysicalMaterial({
    color: color.toLowerCase() === '#ffffff' ? '#f6f1e8' : color, roughness: 0.12, metalness: 0, clearcoat: 1,
    clearcoatRoughness: 0.06, envMapIntensity: 0.85, side: THREE.DoubleSide,
  })
}
export function matteMetal(color: string) {
  return new THREE.MeshPhysicalMaterial({
    color, roughness: 0.42, metalness: 0.28, clearcoat: 0.35,
    clearcoatRoughness: 0.3, envMapIntensity: 1.0,
  })
}
export function glossyMetal(color: string) {
  return new THREE.MeshPhysicalMaterial({
    color, roughness: 0.16, metalness: 0.75, clearcoat: 0.8,
    clearcoatRoughness: 0.12, envMapIntensity: 1.25,
  })
}
export function shadowed<T extends THREE.Mesh>(mesh: T): T {
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}
export function designMaterial(texture: THREE.Texture) {
  return new THREE.MeshPhysicalMaterial({
    map: texture, transparent: true, roughness: 0.22, metalness: 0,
    clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 0.35,
    polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false,
  })
}
