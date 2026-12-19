export type Point = readonly [number, number]
export type Switch = 'A' | 'B'
export type Route = 'main' | 'siding'
type Block = Switch | Route | 'west' | 'east'
export type Edge = { from: Point, to: Point, length: number, block: Block }

export const track = [[-23, 0], [-5, 0], [5, 0], [23, 0]] as const
export const siding = [track[1], [-3, 2], [3, 2], track[2]] as const
const [west, a, b, east] = track
const mainWest = [-4.2, 0] as const
const mainEast = [4.2, 0] as const

function edge(from: Point, to: Point, block: Block): Edge {
  return { from, to, block, length: Math.hypot(to[0] - from[0], to[1] - from[1]) }
}

// Both legs of a turnout share a protected block up to the clearance mark.
export const graph = {
  west: edge(west, a, 'west'),
  east: edge(b, east, 'east'),
  main: [edge(a, mainWest, 'A'), edge(mainWest, mainEast, 'main'), edge(mainEast, b, 'B')],
  siding: [edge(a, siding[1], 'A'), edge(siding[1], siding[2], 'siding'), edge(siding[2], b, 'B')],
}
export const capacity = graph.siding[1].length
export const carLength = 1.8
export const gap = 0.3

export function consistLength(cars: number, length = carLength, spacing = gap) {
  return cars * length + (cars - 1) * spacing
}

export function canClearSwitches(cars: number, length: number, spacing: number) {
  return Number.isInteger(cars) && cars > 0 && length > 0 && spacing >= 0 &&
    consistLength(cars, length, spacing) <= capacity
}

export function reverse(e: Edge): Edge {
  return { ...e, from: e.to, to: e.from }
}

export function sample(path: Edge[], distance: number): Point {
  for (const e of path) {
    if (distance <= e.length) {
      const t = distance / e.length
      return [e.from[0] + t * (e.to[0] - e.from[0]), e.from[1] + t * (e.to[1] - e.from[1])]
    }
    distance -= e.length
  }
  return path.at(-1)!.to
}
