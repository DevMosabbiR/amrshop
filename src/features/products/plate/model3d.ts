// AmrShop, designed and built by Dev MosabbiR

// True 3D ceramic plate, Blender render style. Full round lathe
// plate with rim, well and foot. The whole plate rotates and tilts
// by hand. The design prints on the top face inside the well.
import * as THREE from 'three'
import { ceramic, designMaterial, shadowed, type ProductModel } from '../../mockup-3d/model-types'

export function buildPlate(color: string, texture: THREE.Texture): ProductModel {
  const group = new THREE.Group()
  const mat = ceramic(color)
  const profile: [number, number][] = [
    [0.0, 0.1], [0.55, 0.1], [0.78, 0.12], [1.02, 0.2], [1.24, 0.34],
    [1.38, 0.5], [1.42, 0.56], [1.38, 0.52], [1.2, 0.36], [0.98, 0.24],
    [0.72, 0.17], [0.0, 0.15],
  ]
  const pts = profile.map(([x, y]) => new THREE.Vector2(x, y))
  group.add(shadowed(new THREE.Mesh(new THREE.LatheGeometry(pts, 128), mat)))
  const foot = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.05, 16, 72), mat))
  foot.rotation.x = Math.PI / 2
  foot.position.y = 0.05
  group.add(foot)
  const rimLine = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.012, 8, 128), mat)
  rimLine.rotation.x = Math.PI / 2
  rimLine.position.y = 0.47
  group.add(rimLine)
  const designMesh = new THREE.Mesh(new THREE.CircleGeometry(1.04, 96), designMaterial(texture))
  designMesh.rotation.x = -Math.PI / 2
  designMesh.position.y = 0.185
  group.add(designMesh)
  group.rotation.x = 0.52
  return { group, designMesh, colorMaterials: [mat], centerY: 0.35, cameraDistance: 5.4, groundY: -0.25 }
}
