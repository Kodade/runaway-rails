// North Fork art reference. This still scene uses the scaffold's track layout.
import * as T from 'three'
import { miniature } from '../../src/miniature.js'
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-10, 10, 6.25, -6.25, 0.1, 110)
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false })
renderer.setSize(1600, 1000, false)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.setClearColor(0x7eaf89)
document.body.appendChild(renderer.domElement)
camera.position.set(0, 24, 17.3)
camera.lookAt(0, 0, -0.7)
const { trains, box, cyl, steel, coal } = miniature(scene, 3072)
trains[0].forEach((car, i) => car.position.set(2.1 - i * 2.1, 0, -2))
trains[1].forEach((car, i) => {
  car.position.set(-4.9 + i * 2.1, 0, 0)
  car.rotation.y = Math.PI
})
// The green signal faces the westbound freight. Both eastern exits show stop.
for (const [x, z, on] of [
  [-6.38, 1.43, true],
  [3.62, -2.78, false],
  [5.8, -0.98, false],
]) {
  cyl(x, 0.61, z, 0.055, 1.2, steel)
  box(x, 1.04, z, 0.36, 0.69, 0.22, coal).rotation.x = -0.76
  for (const j of [0, 1]) {
    const lamp = cyl(
      x,
      1.25 - j * 0.203,
      z + 0.026 + j * 0.204,
      0.119,
      0.072,
      on === !!j ? (on ? 0x69ffb6 : 0xff3721) : 0x49505b,
      14,
    )
    lamp.rotation.x = 0.81
    if (on === !!j) lamp.material = new T.MeshBasicMaterial({ color: on ? 0x66ffb1 : 0xff4931 })
  }
}
renderer.render(scene, camera)
