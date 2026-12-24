// The snowy valley: a flat village clearing with soft hills rising around it.
// Everything that stands on the snow reads heightAt().
import * as THREE from 'three'
import { EXPLORE, CHUNK } from '../timeline'

export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function hash2(x, y) {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return h - Math.floor(h)
}
export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
export function fbm(x, y, oct = 4) {
  let s = 0, a = 0.5, f = 1
  for (let i = 0; i < oct; i++) { s += a * noise2(x * f, y * f); f *= 2.03; a *= 0.5 }
  return s
}

/** the centre of the village: the big Christmas tree stands here */
export const TREE = new THREE.Vector3(0, 0, -12)

function rawHeight(x, z, dz) {
  const r = Math.hypot(x - TREE.x, dz)
  const hills = THREE.MathUtils.smoothstep(r, 42, 150) * (5 + 26 * fbm(x * 0.011 + 3, z * 0.011 + 1))
  return (fbm(x * 0.05, z * 0.05) - 0.5) * 0.6 + hills
}
const Z0 = TREE.z - CHUNK / 2
export function heightAt(x, z) {
  if (!EXPLORE) return rawHeight(x, z, z - TREE.z)
  // explore: every 100 m slice is the same; the noise is cross-faded so the slices join without a seam
  const u = (((z - Z0) % CHUNK) + CHUNK) % CHUNK, a = u / CHUNK, dz = u - CHUNK / 2
  return rawHeight(x, Z0 + u, dz) * (1 - a) + rawHeight(x, Z0 + u - CHUNK, dz) * a
}
/** explore: which copy of the village a point is in (0 = the first) */
export const chunkOf = (z) => Math.round((z - TREE.z) / CHUNK)

// ---------------- Santa's route ----------------
// on the snow: in from the hills on the left, past the camera, round behind the big tree...
const ROAD_XZ = [[-125, 38], [-85, 26], [-52, 16], [-24, 11], [0, 9.5], [16, 4], [22, -10], [18, -26], [7, -33]]
export const ROAD = new THREE.CatmullRomCurve3(ROAD_XZ.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', 0.5)
const ROAD_PTS = ROAD.getSpacedPoints(400)
export function distToRoad(x, z) {
  let b = 1e9
  for (const p of ROAD_PTS) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) b = d }
  return Math.sqrt(b)
}

// ---------------- the camera's last shot ----------------
// the camera ends here, looking up at the sky over the tree. The moon, the sleigh's flight and the
// sparkle writing are all placed by angles from this view, so they always land in frame.
export const END_EYE = new THREE.Vector3(1.5, 2.3, 30)
export function viewDir(yaw, pitch, out = new THREE.Vector3()) {   // yaw < 0 = to the left
  return out.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
}
export const END_LOOK = viewDir(-0.05, 0.2)
export const MOON_DIR = viewDir(-0.15, 0.27)
export const WRITE_CENTRE = END_EYE.clone().addScaledVector(viewDir(-0.03, 0.4), 46)

// ...then up into the sky, across the moon and away
const airA = END_EYE.clone().addScaledVector(viewDir(-0.1, 0.13), 70)
const airB = END_EYE.clone().addScaledVector(MOON_DIR, 115)
const airC = END_EYE.clone().addScaledVector(viewDir(-0.36, 0.42), 175)
const airD = END_EYE.clone().addScaledVector(viewDir(-0.55, 0.55), 260)
const routePts = ROAD_XZ.map(([x, z]) => new THREE.Vector3(x, heightAt(x, z), z))
routePts.push(airA, airB, airC, airD)
export const ROUTE = new THREE.CatmullRomCurve3(routePts, false, 'centripetal')
const LEN = ROUTE.getLength()

// arc length along the route at given moments: [time, point index the sleigh is at]
function sAtIndex(i) {
  const lens = ROUTE.getLengths(2000), n = routePts.length - 1
  return lens[Math.round((i / n) * 2000)]
}
const KEYS = [[3.0, 1], [10.0, 4], [13.4, 8], [15.4, 9], [17.4, 10], [20.5, 12]].map(([t, i]) => [t, sAtIndex(i)])
/** distance travelled along the route at time t (piecewise, with smoothed corners) */
export function sleighS(t) {
  const f = (x) => {
    if (x <= KEYS[0][0]) return KEYS[0][1] + (x - KEYS[0][0]) * (KEYS[1][1] - KEYS[0][1]) / (KEYS[1][0] - KEYS[0][0])
    for (let i = 0; i < KEYS.length - 1; i++) {
      const [t0, s0] = KEYS[i], [t1, s1] = KEYS[i + 1]
      if (x <= t1) return s0 + ((x - t0) / (t1 - t0)) * (s1 - s0)
    }
    const [t0, s0] = KEYS[KEYS.length - 2], [t1, s1] = KEYS[KEYS.length - 1]
    return s1 + (x - t1) * (s1 - s0) / (t1 - t0)
  }
  // average over a short window so the speed changes smoothly
  let s = 0
  for (let k = -2; k <= 2; k++) s += f(t + k * 0.18)
  return Math.min(Math.max(s / 5, 0), LEN - 0.01)
}
/** a point on the route a given distance along it; on the ground it follows the snow */
export function routePoint(s, out = new THREE.Vector3()) {
  ROUTE.getPointAt(Math.min(Math.max(s / LEN, 0), 1), out)
  const g = heightAt(out.x, out.z)
  if (out.y < g) out.y = g
  return out
}
export function sleighPos(t, out = new THREE.Vector3()) { return routePoint(sleighS(t), out) }
export const ROUTE_LEN = LEN
/** 0 on the snow, 1 flying */
export const flyingAt = (s) => THREE.MathUtils.smoothstep(s, sAtIndex(8) - 4, sAtIndex(8) + 14)
