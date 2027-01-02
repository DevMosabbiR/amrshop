// AmrShop, designed and built by Dev MosabbiR

// True 3D ceramic mug, Blender render style. Lathe body with inner
// wall and rim, torus handle, glossy clearcoat ceramic. The design
// wraps the outer wall on its own surface mesh.
import * as THREE from 'three'
import { ceramic, coffeeSurface, designMaterial, shadowed, type ProductModel } from '../../mockup-3d/model-types'

export function buildMug(color: string, texture: THREE.Texture): ProductModel {
  const group = new THREE.Group()
  const mat = ceramic(color)
  const pts: THREE.Vector2[] = []
  const profile: [number, number][] = [
    [0.0, 0.02], [0.48, 0.02], [0.67, 0.05], [0.75, 0.16], [0.78, 0.42],
    [0.78, 1.44], [0.77, 1.6], [0.72, 1.66], [0.67, 1.62], [0.65, 1.44],
    [0.63, 0.42], [0.58, 0.24], [0.0, 0.2],
  ]
  profile.forEach(([x, y]) => pts.push(new THREE.Vector2(x, y)))
  const body = shadowed(new THREE.Mesh(new THREE.LatheGeometry(pts, 96), mat))
  group.add(body)
  const handle = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.105, 28, 64, Math.PI), mat))
  handle.position.set(0.75, 0.9, 0)
  handle.rotation.z = -Math.PI / 2
  group.add(handle)
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.635, 72), coffeeSurface())
  coffee.rotation.x = -Math.PI / 2
  coffee.position.y = 1.47
  group.add(coffee)
  const crema = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.63, 72),
    new THREE.MeshPhysicalMaterial({ color: '#8a5a33', roughness: 0.35, clearcoat: 0.6 }),
  )
  crema.rotation.x = -Math.PI / 2
  crema.position.y = 1.472
  group.add(crema)
  const designMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.786, 0.786, 1.02, 96, 1, true),
    designMaterial(texture),
  )
  designMesh.position.y = 0.9
  designMesh.rotation.y = Math.PI
  group.add(designMesh)
  return { group, designMesh, colorMaterials: [mat], centerY: 0.86, cameraDistance: 4.4, groundY: 0 }
}
