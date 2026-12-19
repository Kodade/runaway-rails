// North Fork art reference. This still scene uses the scaffold's track layout.
import * as T from 'three'
import { track, siding } from '../../src/game/siding.ts'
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
const sun = new T.DirectionalLight(0xffe8c5, 2.18)
sun.position.set(-7, 14, 6)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 13, bottom: -13, near: 0.1, far: 38 })
sun.shadow.mapSize.set(3072, 3072)
sun.shadow.bias = -0.00017
sun.shadow.normalBias = 0.014
scene.add(sun, new T.HemisphereLight(0xe2f3ff, 0xb7d2e2, 1.83))
// Repeatable terrain placement keeps the view stable across devices.
let seed = 4200101
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const pick = (a) => a[Math.floor(rand() * a.length)]
const mats = new Map(),
  geos = new Map()
function piece(geo, color, x, y, z, parent = scene, shadow = true) {
  if (!mats.has(color))
    mats.set(color, new T.MeshStandardMaterial({ color, flatShading: true, roughness: 0.87 }))
  const m = new T.Mesh(geo, mats.get(color))
  m.position.set(x, y, z)
  m.castShadow = shadow
  m.receiveShadow = true
  parent.add(m)
  return m
}
const cube = new T.BoxGeometry(1, 1, 1)
function box(x, y, z, w, h, d, c, parent, shadow) {
  const m = piece(cube, c, x, y, z, parent, shadow)
  m.scale.set(w, h, d)
  return m
}
function cyl(x, y, z, r, h, c, n = 12, ratio = 1, parent) {
  const id = n + ':' + ratio
  if (!geos.has(id)) geos.set(id, new T.CylinderGeometry(ratio, 1, 1, n))
  const m = piece(geos.get(id), c, x, y, z, parent)
  m.scale.set(r, h, r)
  return m
}
const rockG = new T.DodecahedronGeometry(1)
function rock(x, y, z, w, h, d, c) {
  const m = piece(rockG, c, x, y, z)
  m.scale.set(w, h, d)
  m.rotation.y = rand() * 3
  return m
}
const coal = 0x172938,
  steel = 0x485764,
  cream = 0xffebbf,
  wood = 0x784934,
  oak = 0xb16c41,
  red = 0xee3723,
  blue = 0x2369ac
function beam(a, b, t, c, parent = scene) {
  const v = new T.Vector3(...a),
    u = new T.Vector3(...b),
    mid = v.clone().lerp(u, 0.5)
  const m = box(mid.x, mid.y, mid.z, t, t, u.distanceTo(v), c, parent)
  m.lookAt(u)
  return m
}
function panel(coords, y, c) {
  const shape = new T.Shape(coords.map(([x, z]) => new T.Vector2(x, -z)))
  const m = piece(new T.ShapeGeometry(shape), c, 0, y, 0, scene, false)
  m.rotation.x = -Math.PI / 2
}
// A winding river, stony banks and a band of shallow water.
const river = (z) => 7.45 + Math.sin(0.65 * z) * 0.57 - 0.18 * z
box(0, -0.36, 0, 25, 0.6, 20, 0x92af70, scene, false)
for (let i = 0; i < 116; i++) {
  const x = rand() * 22 - 11,
    z = rand() * 16 - 8
  if (Math.abs(x - river(z)) < 1.7) continue
  cyl(
    x,
    -0.051 + rand() * 0.02,
    z,
    0.35 + rand() * 1.2,
    0.01,
    pick([0xa1b975, 0x9ab370, 0x8ca96b, 0xabbf78]),
    7,
    1,
  ).scale.z *= 0.6
}
for (const [w, y, c] of [
  [1.17, -0.021, 0xcfc089],
  [1.04, -0.017, 0x57c3bf],
  [0.92, -0.014, 0x198f9c],
  [0.65, -0.01, 0x13758b],
]) {
  const strip = []
  for (let i = -20; i <= 20; i++) {
    const z = i * 0.48
    strip.push([river(z) - w * (1 + 0.075 * Math.sin(z * 4)), z])
  }
  for (let i = 20; i >= -20; i--) {
    const z = i * 0.48
    strip.push([river(z) + w * (1 + 0.07 * Math.sin(z * 3)), z])
  }
  panel(strip, y, c)
}
for (let i = 0; i < 140; i++) {
  const z = rand() * 16 - 8
  if (i % 3 === 0)
    box(
      river(z) + rand() * 1.6 - 0.8,
      0.002,
      z,
      0.022,
      0.01,
      0.08 + rand() * 0.34,
      0x7be4de,
      scene,
      false,
    ).rotation.y = 0.32 * Math.cos(z * 0.65) - 0.16
  else
    rock(
      river(z) + (rand() * 0.54 + 0.91) * pick([-1, 1]),
      -0.045,
      z,
      0.11 + rand() * 0.22,
      0.06 + rand() * 0.18,
      0.1 + rand() * 0.18,
      pick([0x8c927c, 0xb6b699, 0x737f77]),
    )
}
function fir(x, z, h) {
  const col = pick([
    [0x18564d, 0x217459, 0x32825a],
    [0x144853, 0x185864, 0x296865],
    [0x2d6243, 0x43824f, 0x5e975c],
    [0x195653, 0x267564, 0x489370],
  ])
  cyl(x, h * 0.12, z, h * 0.043, h * 0.3, wood, 6)
  for (let j = 0; j < 3; j++)
    cyl(x, h * (0.36 + 0.2 * j), z, h * (0.25 - 0.042 * j), h * 0.51, col[j], 7, 0).rotation.y =
      j * 0.32 + rand()
}
for (let i = 0; i < 60; i++) {
  let x = rand() * 22 - 11,
    z = -5.6 - rand() * 3.4
  if (Math.abs(x - river(z)) < 2.6) continue
  const h = 0.4 + rand() * 2.6
  rock(x, -0.38, z, 1.2 + rand(), h, 1.3, pick([0x587567, 0x577a73, 0x6a7974, 0x75877b]))
}
for (let i = 0; i < 400; i++) {
  const x = rand() * 22 - 11,
    z = rand() * 16 - 8,
    h = 0.52 + rand() * 1.65
  if (
    Math.abs(x - river(z)) < 1.4 ||
    Math.abs(z) < 1.3 ||
    (z < 0 && z > -4.05 && Math.abs(x) < 5.7) ||
    (z > 0 && z < 2.25) ||
    (z > 0 && x > -5.9 && x < 3.5 && z < 5.35) ||
    (x < -6 && z < 0 && z > -4)
  )
    continue
  fir(x, z, h)
}
for (let i = 0; i < 280; i++) {
  const z = rand() * 13 - 6,
    x = rand() * 21 - 10.5
  if (
    Math.abs(x - river(z)) < 1.35 ||
    Math.abs(z) < 0.82 ||
    (z < 0 && z > -3.3 && Math.abs(x) < 5.6) ||
    (z > 1.75 && z < 5 && x > -5.5 && x < 3)
  )
    continue
  const h = 0.07 + rand() * 0.16
  rock(x, 0, z, h * 1.4, h, h, pick([0x639150, 0x6e9344, 0xd9b545, 0x628958]))
}
function depot(x, z, w, d, h, wall, roof) {
  box(x, 0.045, z, w + 0.46, 0.15, d + 0.4, 0xa58d66)
  box(x, h / 2, z, w, h, d, wall)
  for (let s of [-1, 1]) {
    box(x, h + 0.16, z + s * d * 0.28, w + 0.27, 0.095, d * 0.7, roof).rotation.x = s * 0.55
    box(x + s * (w / 2 - 0.06), h / 2, z + d * 0.5, 0.08, h, 0.09, cream)
  }

  box(x, h + 0.37, z, w + 0.34, 0.095, 0.13, coal)
  for (let j = 0; j < Math.round(w / 0.26); j++)
    for (const sign of [-1, 1])
      box(
        x - w * 0.5 + 0.1 + j * 0.26,
        h + 0.211,
        z + sign * d * 0.28,
        0.024,
        0.016,
        d * 0.68,
        roof,
      ).rotation.x = sign * 0.55
  for (let i = 0; i < Math.floor(w / 0.5); i++) {
    let offset = -w * 0.5 + 0.3 + i * 0.5
    if (Math.abs(offset) < 0.32) continue
    box(x + offset, h * 0.54, z + d * 0.5, 0.32, 0.43, 0.04, cream)
    box(x + offset, h * 0.54, z + d * 0.52, 0.25, 0.34, 0.057, coal)
  }
  box(x + 0.05, 0.4, z + d * 0.51, 0.32, 0.77, 0.06, wood)
  box(x + 0.05, 0.98, z + d * 0.586, 0.52, 0.07, 0.33, roof)
  box(x + 0.13, 0.41, z + d * 0.56, 0.05, 0.05, 0.035, cream)
  box(x - w / 3, h + 0.5, z - 0.1, 0.18, 0.55, 0.25, 0x824537)
}
depot(-2.64, 3, 3.25, 1.16, 1.05, 0xf1c16f, 0xaa3e28)
depot(-0.05, 3.23, 1.34, 1, 0.82, 0xc56d36, 0x324d59)
depot(-7.8, -2.65, 1.94, 1.05, 0.81, 0xe2a250, 0x764238)
box(-1.84, 0.045, 1.87, 7.5, 0.16, 0.85, 0xb48a57)
for (let i = 0; i < 44; i++)
  box(-5.5 + 0.17 * i, 0.13, 1.87, 0.158, 0.03, 0.83, pick([0xc5985b, 0xb98250, 0xd4a76d]))
for (let s of [-1, 1]) box(-1.83, 0.135, 1.87 + s * 0.4, 7.5, 0.04, 0.055, cream)
for (let i = 0; i < 4; i++) {
  const x = -5.02 + 0.52 * (i % 2),
    z = 1.8 + 0.34 * Math.floor(i / 2)
  box(x, 0.34, z, 0.43, 0.38, 0.32, oak)
  box(x, 0.53, z, 0.38, 0.02, 0.05, 0x753b22)
}
for (const x of [1.35, 1.95]) for (const z of [2.67, 3.24]) box(x, 0.78, z, 0.09, 1.56, 0.11, wood)
for (const z of [2.67, 3.24])
  for (const s of [-1, 1]) beam([1.65 + s * 0.3, 0.1, z], [1.65 - s * 0.3, 1.4, z], 0.065, wood)
cyl(1.65, 1.73, 2.95, 0.57, 1.02, 0xb36e3c, 16)
for (const y of [1.31, 1.7, 2.1]) cyl(1.65, y, 2.95, 0.585, 0.065, coal, 16)
cyl(1.65, 2.46, 2.95, 0.74, 0.53, 0x7b3830, 16, 0)
cyl(1.65, 2.78, 2.95, 0.075, 0.155, cream, 8)
for (let x = -9; x < 9; x += 0.75) {
  if ((x > -6 && x < 2) || Math.abs(x - river(4)) < 1.8) continue
  box(x, 0.15, 4, 0.07, 0.44, 0.07, wood)
  box(x + 0.375, 0.24, 4, 0.78, 0.075, 0.07, oak)
}
function line(a, b, wide = true) {
  const [x, z] = a,
    [u, v] = b,
    dx = u - x,
    dz = v - z,
    len = Math.hypot(dx, dz),
    rot = -Math.atan2(dz, dx)
  const along = (t, off, y, w, h, d, color) =>
    (box(x + dx * t - (dz / len) * off, y, z + dz * t + (dx / len) * off, w, h, d, color).rotation.y = rot)
  if (wide) along(0.5, 0, 0.027, len + 0.18, 0.15, 1.04, 0x8a8070)
  for (let i = 0; i < Math.round(len * 4.2); i++)
    along((i + 0.5) / Math.round(len * 4.2), 0, 0.124, 0.131, 0.099, 0.91, pick([wood, 0x694432, 0x553c2e]))
  for (const off of [-0.284, 0.284]) {
    along(0.5, off, 0.2, len + 0.016, 0.11, 0.07, 0x403a34)
    along(0.5, off, 0.26, len + 0.016, 0.028, 0.063, 0xcdc6b6)
  }
}
// The track graph uses positive north. World Z points south. Extend the approaches to the edges of the frame.
for (const points of [track, siding])
  for (let i = 1; i < points.length; i++) {
    let [x, y] = points[i - 1],
      [u, v] = points[i]
    if (u === 9) u = 11
    if (x === -9) x = -11
    if (x === 5) {
      line([5, 0], [6, 0])
      line([6, 0], [9, 0], false)
      line([9, 0], [11, 0])
    } else line([x, -y], [u, -v])
  }
for (const sign of [-1, 1]) {
  const z = sign * 0.54
  box(7.5, 0.04, z, 3.1, 0.16, 0.13, coal)
  box(7.5, 0.83, z, 3.1, 0.1, 0.09, steel)
  for (let i = 0; i <= 6; i++) {
    const x = 6 + i * 0.5
    box(x, 0.45, z, 0.06, 0.8, 0.065, steel)
    if (i < 6) beam([x, i % 2 ? 0.08 : 0.8, z], [x + 0.5, i % 2 ? 0.8 : 0.08, z], 0.073, steel)
  }
}
// Every vehicle has the same nominal 1.8 unit length and a 0.3 unit coupling gap.
function wagon(x, z, kind, c, dir = 1) {
  const group = new T.Group()
  group.position.set(x, 0, z)
  group.rotation.y = dir === 1 ? 0 : Math.PI
  scene.add(group)
  const b = (x, y, z, w, h, d, c) => box(x, y, z, w, h, d, c, group)
  b(0, 0.48, 0, 1.79, 0.22, 0.74, coal)
  b(0, 0.43, 0, 2.12, 0.1, 0.13, coal)
  for (const xx of [-0.68, -0.44, 0.44, 0.68])
    for (const zz of [-0.32, 0.32])
      cyl(xx, 0.37, zz, 0.108, 0.094, coal, 10, 1, group).rotation.x = Math.PI / 2
  if (kind === 'engine') {
    b(-0.17, 0.88, 0, 1.41, 0.65, 0.79, c)
    b(0.54, 0.77, 0, 0.59, 0.46, 0.79, c)
    b(0.75, 0.73, 0, 0.235, 0.38, 0.71, c)
    b(0.26, 1.18, 0, 0.55, 0.32, 0.76, c)
    b(0.29, 1.37, 0, 0.59, 0.095, 0.8, coal)
    b(0.556, 1.19, 0, 0.025, 0.195, 0.679, coal)
    b(0.572, 1.19, 0, 0.035, 0.2, 0.036, cream)
    for (const off of [-1, 1]) {
      b(0.337, 1.183, off * 0.397, 0.29, 0.211, 0.035, coal)
      b(0.34, 1.222, off * 0.413, 0.236, 0.05, 0.02, 0x8bbac4)
      for (let k = 0; k < 2; k++) b(-0.019, 0.69 + k * 0.14, 0.402 * off, 1.69, 0.061, 0.02, cream)
      for (let j = 0; j < 8; j++) b(-0.76 + 0.084 * j, 1.036, 0.401 * off, 0.047, 0.167, 0.03, coal)
      for (let j = 0; j < 2; j++)
        b(0.878, 0.63 + 0.14 * j, off * 0.19, 0.04, 0.058, 0.407, cream).rotation.x = -off * 0.39
      b(0.67, 0.968, off * 0.395, 0.42, 0.06, 0.03, cream)
    }
    b(0.27, 1.422, 0, 0.56, 0.022, 0.75, c)
    b(-0.405, 1.216, 0, 0.93, 0.07, 0.77, steel)
    for (let j = 0; j < 2; j++) cyl(-0.64 + 0.44 * j, 1.274, 0, 0.173, 0.057, coal, 14, 1, group)
    cyl(0.881, 0.887, 0, 0.087, 0.054, 0xfff8be, 14, 1, group).rotation.z = Math.PI / 2
  } else if (kind === 'box') {
    b(0, 0.86, 0, 1.71, 0.65, 0.78, c)
    b(0, 1.19, 0, 1.76, 0.065, 0.83, c)
    for (let j = 0; j < 11; j++) b(-0.79 + j * 0.158, 1.24, 0, 0.026, 0.046, 0.829, c)
    for (let j = -1; j <= 1; j += 2) {
      b(0, 0.87, j * 0.41, 0.52, 0.58, 0.04, wood)
      for (let n = 0; n < 5; n++) b(0, 0.669 + 0.09 * n, j * 0.436, 0.49, 0.04, 0.03, c)
      for (let n = 0; n < 9; n++) b(-0.8 + n * 0.2, 0.86, j * 0.41, 0.037, 0.65, 0.027, c)
    }
  } else if (kind === 'tank') {
    cyl(0, 0.89, 0, 0.38, 1.62, c, 18, 1, group).rotation.z = Math.PI / 2
    for (const off of [-0.55, 0.55])
      cyl(off, 0.89, 0, 0.389, 0.075, steel, 18, 1, group).rotation.z = Math.PI / 2
    cyl(0, 1.29, 0, 0.145, 0.135, steel, 8, 1, group)
  } else {
    for (let i = -1; i <= 1; i++)
      for (let j = 0; j < 2; j++)
        cyl(0, 0.68 + 0.235 * j, i * 0.243, 0.121, 1.72, j ? 0xe09c4c : 0xb47436, 10, 1, group).rotation.z =
          Math.PI / 2
    for (const off of [-0.56, 0.56]) b(off, 0.887, 0, 0.073, 0.52, 0.814, steel)
  }
}
wagon(2.1, -2, 'engine', red)
wagon(0, -2, 'box', 0xd78722)
wagon(-2.1, -2, 'tank', 0xd3d8c5)
wagon(-4.9, 0, 'engine', blue, -1)
wagon(-2.8, 0, 'box', 0xb84927)
wagon(-0.7, 0, 'logs', wood)
wagon(1.4, 0, 'box', 0x2d7c86)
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
