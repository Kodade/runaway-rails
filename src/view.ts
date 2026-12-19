import * as T from 'three'
import { miniature } from './miniature.js'
import { graph, track } from './game/siding.ts'
import type { Edge } from './game/siding.ts'
import type { Dispatch } from './game/dispatch.ts'

// Batch within each moving car and once for the landscape. Colors vary per instance.
function batch(parent: T.Object3D) {
  const buckets = new Map<string, T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[]>()
  for (const child of parent.children) {
    if (!(child instanceof T.Mesh)) continue
    const key = child.geometry.uuid + child.castShadow
    if (!buckets.has(key)) buckets.set(key, [])
    buckets.get(key)!.push(child)
  }
  for (const meshes of buckets.values()) {
    if (meshes.length < 2) continue
    const first = meshes[0]
    const material = first.material.clone()
    material.color.set(0xffffff)
    const instances = new T.InstancedMesh(first.geometry, material, meshes.length)
    instances.castShadow = first.castShadow
    instances.receiveShadow = true
    meshes.forEach((mesh, i) => {
      mesh.updateMatrix()
      instances.setMatrixAt(i, mesh.matrix)
      instances.setColorAt(i, mesh.material.color)
      parent.remove(mesh)
    })
    parent.add(instances)
  }
}

export function makeView(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.setClearColor(0x92af70)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-14, 14, 6, -6, 0.1, 110)
  camera.position.set(0, 24, 17.3)
  camera.lookAt(0, 0, -0.7)
  // The camera is fixed. Redraw the terrain and its shadows only when the viewport changes.
  const landscape = new T.Scene()
  const backdrop = new T.WebGLRenderTarget(1, 1, { samples: 2 })
  backdrop.texture.colorSpace = T.SRGBColorSpace
  scene.background = backdrop.texture
  const stock: T.Group[][] = miniature(landscape, canvas.clientWidth < 720 ? 512 : 1024).trains
  // Reuse the teal boxcar on the final freight run.
  stock[0].push(stock[1][3].clone())
  const tags = stock[0].slice(1).map(() => {
    const tag = document.createElement('span')
    tag.className = 'plate cargo'
    tag.setAttribute('aria-hidden', 'true')
    canvas.parentElement!.append(tag)
    return tag
  })
  scene.add(...stock.flat())
  for (const child of landscape.children) {
    if (child instanceof T.Light) {
      const light = child.clone()
      light.castShadow = false
      scene.add(light)
    }
  }
  batch(landscape)
  stock.flat().forEach(batch)

  function highlight(e: Edge, dashed: boolean) {
    const group = new T.Group()
    group.position.set(e.from[0], 0.29, -e.from[1])
    group.rotation.y = Math.atan2(e.to[1] - e.from[1], e.to[0] - e.from[0])
    const material = new T.MeshBasicMaterial({ color: dashed ? 0xfff0cc : 0x65e2aa })
    const count = dashed ? Math.ceil(e.length / 0.42) : 1
    const geometry = new T.BoxGeometry(e.length / count * (dashed ? 0.5 : 1), 0.02, 0.14)
    for (let i = 0; i < count; i++) {
      const bar = new T.Mesh(geometry, material)
      bar.position.x = e.length * (i + 0.5) / count
      group.add(bar)
    }
    scene.add(group)
    return group
  }

  const marks = [graph.west, ...graph.main, ...graph.siding, graph.east].map(edge => ({
    edge, line: highlight(edge, false), preview: highlight(edge, true),
  }))
  const plates = ['red', 'blue'].map(id => document.getElementById(id)!)
  const projection = new T.Vector3()
  function place(el: HTMLElement, x: number, y: number, north: number) {
    projection.set(x, y, -north).project(camera)
    el.style.left = (1 + projection.x) * 50 + '%'
    el.style.top = (1 - projection.y) * 50 + '%'
  }
  const fog = new T.Fog(0xb6cdd7, 22, 36)
  function cacheLandscape() {
    renderer.setRenderTarget(backdrop)
    renderer.render(landscape, camera)
    renderer.setRenderTarget(null)
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 720 ? 1.25 : 1.5, 1800 / w))
    renderer.setSize(w, h, false)
    camera.top = 14 * h / w
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    backdrop.setSize(canvas.width, canvas.height)
    cacheLandscape()
    place(document.getElementById('washout')!, 0, 0.25, 0)
    place(document.getElementById('A')!, track[1][0], 0.26, 0)
    place(document.getElementById('B')!, track[2][0], 0.26, 0)
  }

  function draw(game: Dispatch) {
    if (!!landscape.fog !== game.emergency) {
      landscape.fog = game.emergency ? fog : null
      cacheLandscape()
    }
    const selected = new Set<Edge>()
    const proposed = new Set<Edge>()
    for (const point of ['A', 'B'] as const) {
      const route = game.points[point]
      const index = point === 'A' ? 0 : 2
      selected.add(graph[route][index])
      if (document.activeElement?.id === point && !game.owner(point)) {
        const other = graph[route === 'main' ? 'siding' : 'main']
        proposed.add(other[index])
        proposed.add(other[1])
      }
    }
    plates[1].hidden = game.trains.length === 1
    stock[1].forEach(group => { group.visible = game.trains.length > 1 })
    tags.forEach((tag, i) => {
      const t = game.trains[0]
      tag.hidden = !t.cargo || i >= t.cars - 1 || t.unloaded
      const symbol = t.cargo === 'main' ? '●' : '▲'
      if (tag.textContent !== symbol) tag.textContent = symbol
    })
    game.trains.forEach((t, i) => {
      const route = t.route ?? game.points[t.entry]
      if (t.stage === 'approach' || t.stage === 'entering') selected.add(graph[route][1])
      if (t.stage === 'leaving' || (t.stage === 'waiting' && game.points[t.exit] === route))
        selected.add(t.exit === 'A' ? graph.west : graph.east)
      stock[i].forEach((group, j) => {
        group.visible = j < t.cars
        if (!group.visible) return
        const car = t.car(j)
        group.position.set(car.x, 0, -car.north)
        group.rotation.y = car.angle
        if (j && t.cargo) place(tags[j - 1], car.x, 1.34, car.north)
        if (j === 0) {
          place(plates[i], car.x, 1.18, car.north)
          if (game.emergency) plates[i].style.left = 'max(22px, ' + plates[i].style.left + ')'
        }
      })
    })
    for (const mark of marks) {
      const closed = game.washout && graph[game.washout].includes(mark.edge)
      mark.line.visible = !closed && selected.has(mark.edge)
      mark.preview.visible = !closed && proposed.has(mark.edge) && !mark.line.visible
    }
    renderer.render(scene, camera)
  }
  return { resize, draw }
}
