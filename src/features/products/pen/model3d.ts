// AmrShop, designed and built by Dev MosabbiR

// True 3D metal pen, Blender render style. Glossy barrel, cone tip,
// click button, pocket clip and trim rings. The design wraps the
// barrel below the clip, like real barrel print.
import * as THREE from 'three'
import { designMaterial, glossyMetal, shadowed, type ProductModel } from '../../mockup-3d/model-types'

export function buildPen(color: string, texture: THREE.Texture): ProductModel {
  const group = new THREE.Group()
  const mat = glossyMetal(color)
  const chrome = glossyMetal('#d7d9dc')
  const barrel = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.05, 64), mat))
  barrel.position.y = 1.55
  group.add(barrel)
  const grip = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.13, 0.42, 64), mat))
  grip.position.y = 0.42
  group.add(grip)
  const tip = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 48), chrome))
  tip.rotation.x = Math.PI
  tip.position.y = 0.14
  group.add(tip)
  const button = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.115, 0.3, 48), mat))
  button.position.y = 2.72
  group.add(button)
  ;[0.64, 2.56].forEach((y) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.018, 12, 64), chrome)
    ring.rotation.x = Math.PI / 2
    ring.position.y = y
    group.add(ring)
  })
  const clip = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.95, 0.035), chrome))
  clip.position.set(0, 2.08, -0.205)
  group.add(clip)
  const clipTop = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.09), chrome))
  clipTop.position.set(0, 2.55, -0.17)
  group.add(clipTop)
  const designMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.174, 0.174, 1.5, 64, 1, true),
    designMaterial(texture),
  )
  designMesh.position.y = 1.45
  designMesh.rotation.y = Math.PI
  group.add(designMesh)
  return { group, designMesh, colorMaterials: [mat], centerY: 1.45, cameraDistance: 5.2, groundY: 0 }
}
