export const track = [[-9, 0], [-5, 0], [5, 0], [9, 0]] as const
export const siding = [[-5, 0], [-3, 2], [3, 2], [5, 0]] as const
export const capacity = siding[2][0] - siding[1][0]

export function canClearSwitches(cars: number, carLength: number, gap: number) {
  const length = cars * carLength + (cars - 1) * gap
  return Number.isInteger(cars) && cars > 0 && carLength > 0 && gap >= 0 && length <= capacity
}
