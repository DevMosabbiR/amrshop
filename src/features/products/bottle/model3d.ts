// AmrShop, designed and built by Dev MosabbiR

// True 3D steel bottle matched to Dev's reference photo: tall slim
// matte royal blue bottle, straight body, gently rounded shoulder,
// short neck ring and a wide flat cap in the same royal blue. The
// proportions follow the photo: total height about 3.4 times the body
// diameter, cap about 8 percent of the height and about two thirds
// of the body width. Powder coat grain, soft sheen, no plastic shine.
import * as THREE from 'three'
import { designMaterial, shadowed, type ProductModel } from '../../mockup-3d/model-types'

// Fine powder coat grain, like the matte texture in the reference.
function powderCoat(color: string) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  let seed = 7
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (rand() - 0.5) * 110
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const grain = new THREE.CanvasTexture(canvas)
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping
  grain.repeat.set(10, 18)
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.62,
    roughnessMap: grain,
    bumpMap: grain,
    bumpScale: 0.35,
    metalness: 0.12,
    clearcoat: 0.08,
    clearcoatRoughness: 0.6,
    envMapIntensity: 0.72,
    specularIntensity: 0.55,
  })
}

export function buildBottle(color: string, texture: THREE.Texture): ProductModel {
  const group = new THREE.Group()
  const mat = powderCoat(color)
  // Body radius 0.5, straight wall up to the shoulder at 2.68, then a
  // gentle curve into the short neck ring under the cap.
  const profile: [number, number][] = [
    [0.0, 0.015], [0.36, 0.015], [0.46, 0.04], [0.495, 0.1], [0.5, 0.22],
    [0.5, 2.68], [0.497, 2.8], [0.478, 2.92], [0.44, 3.02], [0.39, 3.09],
    [0.335, 3.13], [0.3, 3.15], [0.295, 3.2],
  ]
  const pts = profile.map(([x, y]) => new THREE.Vector2(x, y))
  group.add(shadowed(new THREE.Mesh(new THREE.LatheGeometry(pts, 128), mat)))
  // Wide flat cap, same royal blue, flat top with a soft edge and a
  // subtle seam where it meets the neck, like the reference.
  const capProfile: [number, number][] = [
    [0.0, 3.42], [0.29, 3.42], [0.322, 3.405], [0.33, 3.37],
    [0.33, 3.16], [0.326, 3.13], [0.3, 3.12],
  ]
  const capPts = capProfile.map(([x, y]) => new THREE.Vector2(x, y))
  group.add(shadowed(new THREE.Mesh(new THREE.LatheGeometry(capPts, 128), mat)))
  const seam = new THREE.Mesh(
    new THREE.TorusGeometry(0.302, 0.006, 8, 96),
    new THREE.MeshPhysicalMaterial({ color: '#101f4d', roughness: 0.7, metalness: 0.1 }),
  )
  seam.rotation.x = Math.PI / 2
  seam.position.y = 3.125
  group.add(seam)
  // Print surface wraps the straight body, tall like the vertical
  // print in the reference photo.
  const designMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.505, 0.505, 2.1, 128, 1, true),
    designMaterial(texture),
  )
  designMesh.position.y = 1.42
  designMesh.rotation.y = Math.PI
  group.add(designMesh)
  return {
    group, designMesh, colorMaterials: [mat],
    centerY: 1.68, cameraDistance: 8.1, cardCameraDistance: 7.0,
    initialX: 0.22, groundY: 0,
  }
}
