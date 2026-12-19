import * as THREE from 'three'
import { siding, track } from './game/siding.ts'
import './style.css'

function draw(renderer: THREE.WebGLRenderer) {
  renderer.setSize(800, 400, false)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x203d39)
  const camera = new THREE.OrthographicCamera(-10, 10, 5, -5, 0.1, 50)
  camera.position.set(0, 10, 9)
  camera.lookAt(0, 0, -0.7)
  const light = new THREE.DirectionalLight(0xfff5e2, 2)
  light.position.set(-3, 5, 1)
  scene.add(light, new THREE.AmbientLight(0xffffff, 1.2))
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }))
    mesh.position.set(x, y, z)
    scene.add(mesh)
    return mesh
  }
  for (const line of [track, siding]) {
    for (let i = 1; i < line.length; i++) {
      const [x, y] = line[i - 1]
      const [u, v] = line[i]
      const bed = box((x + u) / 2, 0, -(y + v) / 2, Math.hypot(u - x, v - y), 0.12, 0.45, 0xaac4b7)
      bed.rotation.y = Math.atan2(v - y, u - x)
    }
  }
  for (const x of [-8, -6.7, -5.4]) box(x, 0.44, 0, 1.1, 0.8, 0.84, 0xf4b948)
  for (const x of [6.7, 8]) box(x, 0.44, 0, 1.1, 0.8, 0.84, 0x89cff3)
  renderer.render(scene, camera)
}

const host = document.querySelector('#scene')!
const canvas = document.createElement('canvas')
const context = canvas.getContext('webgl2', { antialias: true })
if (context) {
  host.append(canvas)
  draw(new THREE.WebGLRenderer({ canvas, context }))
} else {
  host.textContent = 'Enable WebGL 2 to see North Fork.'
}
