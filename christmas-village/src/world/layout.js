// Where everything in the village stands (x, z on the snow; the big tree is at 0, -12).
import { distToRoad, TREE } from './terrain'

export const POND = { x: -13, z: 22, r: 5.5 }

// cabins: [x, z, facing (radians), scale]
export const CABINS = [
  [-23, -7, 0.9, 1.0],
  [-15, -32, 0.4, 0.9],
  [33, -20, -1.1, 1.05],
  [21, 22, -2.4, 0.95],
  [-38, 2, 1.3, 0.85],
  [12, -44, 0.1, 0.9],
]

// snowmen: [x, z, scale, hat, scarf colour, facing]
export const SNOWMEN = [
  [7.5, 24, 1.05, 'top', '#d4202c', -0.5],
  [-6.5, 15, 0.9, 'beanie', '#1f8a4c', 0.6],
  [10.5, 14, 1.15, 'beanie', '#e8b020', -0.7],
  [-9, 3, 1.0, 'top', '#2c6cd4', 0.25],
  [7, -2, 0.85, 'bucket', '#d4202c', -0.2],
  [-3, 30, 0.8, 'beanie', '#c23a8a', 0.35],
]

// lamp posts along the road: distance along the road (m), side
export const LAMPS = [[40, 1], [62, -1], [84, 1], [104, -1], [122, 1], [142, -1], [160, 1]]

/** true where a tree may grow */
export function clearOf(x, z) {
  if (Math.hypot(x - TREE.x, z - TREE.z) < 9) return false
  if (distToRoad(x, z) < 4.5) return false
  if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 3) return false
  for (const [cx, cz, , s] of CABINS) if (Math.hypot(x - cx, z - cz) < 7 * s) return false
  for (const [sx, sz] of SNOWMEN) if (Math.hypot(x - sx, z - sz) < 3) return false
  // keep the camera's way in open: the dive from the sky and the walk among the snowmen
  if (segDist(x, z, 0, 14, 80, 114) < 16) return false
  if (segDist(x, z, -4, 14, 9, 36) < 6) return false
  return true
}
function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az
  const k = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)))
  return Math.hypot(px - ax - dx * k, pz - az - dz * k)
}
