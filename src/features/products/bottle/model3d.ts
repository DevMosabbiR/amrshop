// AmrShop, designed and built by Dev MosabbiR

// True 3D steel bottle, Blender render style. Lathe profile follows
// the matte navy reference bottle: flat base, straight body, soft
// shoulder, short neck and a wide cap. Design wraps the body.
import * as THREE from 'three'
import { designMaterial, matteMetal, shadowed, type ProductModel } from '../../mockup-3d/model-types'

export function buildBottle(color: string, texture: THREE.Texture): ProductModel {
  const group = new THREE.Group()
  const mat = matteMetal(color)
  const profile: [number, number][] = [
    [0.0, 0.02], [0.45, 0.02], [0.58, 0.06], [0.62, 0.2], [0.62, 1.86],
    [0.6, 2.04], [0.53, 2.2], [0.4, 2.32], [0.31, 2.38], [0.3, 2.48],
  ]
  const pts = profile.map(([x, y]) => new THREE.Vector2(x, y))
  group.add(shadowed(new THREE.Mesh(new THREE.LatheGeometry(pts, 96), mat)))
  const cap = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.42, 72), mat))
  cap.position.y = 2.62
  group.add(cap)
  const capTop = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.35, 0.06, 72), mat))
  capTop.position.y = 2.87
  group.add(capTop)
  for (let i = 0; i < 3; i++) {
    const groove = new THREE.Mesh(new THREE.TorusGeometry(0.352, 0.008, 8, 72), mat)
    groove.rotation.x = Math.PI / 2
    groove.position.y = 2.5 + i * 0.11
    group.add(groove)
  }
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.02, 10, 72), mat)
  baseRing.rotation.x = Math.PI / 2
  baseRing.position.y = 0.07
  group.add(baseRing)
  const designMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.626, 0.626, 1.42, 96, 1, true),
    designMaterial(texture),
  )
  designMesh.position.y = 1.02
  designMesh.rotation.y = Math.PI
  group.add(designMesh)
  return { group, designMesh, colorMaterials: [mat], centerY: 1.42, cameraDistance: 5.6, groundY: 0 }
}
