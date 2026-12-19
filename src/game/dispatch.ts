import { carLength, consistLength, gap, graph, reverse, sample } from './siding.ts'
import type { Edge, Route, Switch } from './siding.ts'

export type NumberPlate = 12 | 47
type Stage = 'approach' | 'entering' | 'waiting' | 'leaving' | 'done'
const step = 1 / 120
const speed = 2.4
export const yards = { main: 'Port', siding: 'Mill' } as const
const orders: Route[] = ['main', 'siding', 'main']
const epsilon = 1e-8

export class Train {
  id: NumberPlate
  entry: Switch
  exit: Switch
  cars: number
  cargo?: Route
  braking = false
  unloaded = false

  get length() { return consistLength(this.cars) }
  get brakeDistance() { return this.cargo ? (this.cars - 1) * 1.2 : 0 }
  history: Edge[]
  front: number
  target: number
  route?: Route
  stage: Stage = 'approach'
  requested = false

  constructor(id: NumberPlate, order?: number) {
    this.id = id
    this.entry = id === 12 ? 'A' : 'B'
    this.exit = id === 12 ? 'B' : 'A'
    this.cars = id === 12 ? 3 : 4
    if (order !== undefined) {
      this.cars = order + 2
      this.cargo = orders[order]
    }
    this.history = [id === 12 ? graph.west : reverse(graph.east)]
    this.front = this.target = this.history[0].length - 0.5
  }

  get moving() { return this.stage === 'entering' || this.stage === 'leaving' }
  get point() { return this.stage === 'approach' || this.stage === 'entering' ? this.entry : this.exit }

  // Reserve ahead to the signal. Release each traversed block independently at the rear face.
  holds(block: Edge['block']) {
    if (this.stage === 'done') return false
    let end = 0
    return this.history.some(e => {
      end += e.length
      return e.block === block && this.front - this.length < end - epsilon
    })
  }

  car(index: number) {
    const center = this.front - carLength / 2 - index * (carLength + gap)
    const [x, north] = sample(this.history, center)
    const rear = sample(this.history, center - 0.68)
    const nose = sample(this.history, center + 0.68)
    return { x, north, angle: Math.atan2(nose[1] - rear[1], nose[0] - rear[0]) }
  }

  path(route: Route) {
    const [a, middle, b] = graph[route]
    if (this.stage === 'approach') return this.id === 12 ? [a, middle] : [reverse(b), reverse(middle)]
    return this.id === 12 ? [b, graph.east] : [reverse(a), reverse(graph.west)]
  }

  // Integrate constant deceleration from cruise speed to rest at the signal.
  move() {
    const remaining = this.target - this.front
    const distance = this.stage === 'entering' ? this.brakeDistance : 0
    const travel = speed * step
    if (!distance || remaining >= distance + travel) {
      this.front = Math.min(this.target, this.front + travel)
      return
    }
    this.braking = true
    // v² = 2ad. On the first braking tick, spend any cruise portion first.
    const fraction = Math.sqrt(Math.min(1, remaining / distance))
    const brakingTravel = travel - Math.max(0, remaining - distance)
    this.front = this.target - distance * Math.max(0, fraction - brakingTravel / (2 * distance)) ** 2
  }

  depart(route: Route, path: Edge[]) {
    this.route = route
    this.history.push(...path)
    this.target = this.history.reduce((sum, e) => sum + e.length, 0)
    this.stage = this.stage === 'approach' ? 'entering' : 'leaving'
  }
}

export class Dispatch {
  trains = [new Train(12), new Train(47)]
  points: Record<Switch, Route> = { A: 'main', B: 'main' }
  paused = false
  result: 'playing' | 'failed' | 'won' = 'playing'
  notice = 'Pass both trains. Choose a track at A and B, then clear a signal.'
  ticks = 0
  private remainder = 0

  freight: boolean
  delivered = 0
  get total() { return orders.length }

  constructor(freight = false) {
    this.freight = freight
    if (freight) this.loadOrder()
  }

  private loadOrder() {
    const t = new Train(12, this.delivered)
    this.trains = [t]
    this.notice = (this.delivered ? 'One car added. ' : '') +
      'Set A for ' + yards[t.cargo!] + ', then clear 12 to enter.'
  }

  private arrive(t: Train) {
    t.braking = false
    t.stage = t.stage === 'entering' ? 'waiting' : 'done'
    if (t.stage === 'done') {
      if (this.freight && this.delivered < this.total) this.loadOrder()
      else this.notice = t.id + ' clear of North Fork.'
      return
    }
    if (t.holds(t.entry)) {
      this.result = 'failed'
      this.notice = this.freight
        ? 'Too long for Mill. The tail locks A. Use Port on main for this load.'
        : 'Dispatch failed. 47 needs 8.1 units. Its tail locks B on the 6-unit siding. Retry with 12 there.'
      return
    }
    if (t.cargo && t.route !== t.cargo) {
      this.result = 'failed'
      this.notice = 'Wrong yard. ' + yards[t.route!] + ' cannot unload ' + yards[t.cargo] + ' cars. Retry the shift.'
      return
    }
    if (t.cargo) {
      t.unloaded = true
      this.delivered++
    }
    this.notice = t.cargo
      ? yards[t.cargo] + ' unloaded. Set B for ' + yards[t.cargo] + ' and clear 12 to leave.'
      : t.id + ' waiting. Set ' + t.exit + ' to ' + t.route + ' for departure.'
  }

  owner(block: Edge['block']) {
    return this.trains.find(t => t.holds(block))
  }

  throwPoint(point: Switch) {
    if (this.result !== 'playing') return
    const owner = this.owner(point)
    if (owner) {
      this.notice = point + ' locked by ' + owner.id + ' until its last car clears.'
      return
    }
    for (const t of this.trains) {
      if (t.point === point) t.requested = false
    }
    this.points[point] = this.points[point] === 'main' ? 'siding' : 'main'
    this.notice = point + ' set to ' + this.points[point] + '.'
  }

  signal(t: Train) {
    if (this.result !== 'playing' || t.stage === 'done' || t.moving) return
    t.requested = !t.requested
    this.notice = t.id + (t.requested ? ' requested via ' + this.points[t.point] : ' held') + '.'
  }

  private resolve() {
    const requests = this.trains.filter(t => t.requested)
    const messages: string[] = []
    const proposals: { t: Train, route: Route, path: Edge[] }[] = []
    for (const t of requests) {
      t.requested = false
      const route = this.points[t.point]
      if (t.route && t.route !== route) {
        messages.push(t.id + ' held. Set ' + t.exit + ' to ' + (this.freight ? yards[t.route] : t.route) + '.')
        continue
      }
      const path = t.path(route)
      const owner = path.map(e => this.owner(e.block)).find(Boolean)
      if (owner) {
        messages.push(t.id + ' held. ' + owner.id + ' must clear the route first.')
        continue
      }
      proposals.push({ t, route, path })
    }
    // Evaluate against one snapshot. Neither driver wins a conflicting simultaneous request.
    if (proposals.length === 2 && proposals[0].path.some(e =>
      proposals[1].path.some(other => other.block === e.block))) {
      this.notice = 'Both held. Choose separate tracks for 12 and 47.'
      return
    }
    for (const { t, route, path } of proposals) {
      t.depart(route, path)
      messages.push(t.id + (t.id === 12 ? ' east' : ' west') + ' cleared via ' + route + '.')
    }
    this.notice = messages.join(' ')
  }

  advance(seconds: number) {
    if (this.paused || this.result !== 'playing') return
    this.remainder += seconds
    while (this.remainder + epsilon >= step && this.result === 'playing') {
      this.remainder -= step
      this.ticks++
      if (this.trains.some(t => t.requested)) this.resolve()
      for (const t of this.trains) {
        if (!t.moving) continue
        const held = t.holds(t.point)
        const braking = t.braking
        t.move()
        if (!braking && t.braking) this.notice = '12 braking over ' + t.brakeDistance.toFixed(1) + ' units.'
        if (held && !t.holds(t.point)) this.notice = t.point + ' is free. ' + t.id + ' has cleared the points.'
        if (t.front < t.target - epsilon) continue
        t.front = t.target
        this.arrive(t)
      }
      if (this.trains.every(t => t.stage === 'done')) {
        this.result = 'won'
        this.notice = this.freight ? 'All freight delivered. Train 12 clear of North Fork!' : 'Shift complete! Both trains safely past North Fork.'
      }
    }
  }
}
