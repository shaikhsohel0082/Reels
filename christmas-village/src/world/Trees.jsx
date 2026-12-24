import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { heightAt, rng, TREE, fbm } from './terrain'
import { clearOf } from './layout'
import { QUALITY, U, reel, sm, LIGHTS_ON, EXPLORE, CHUNK, WALK_X } from '../timeline'
import { makeBulbs, BULB_COLOURS } from '../fx/Bulbs'
import { mat, GEO } from '../characters/parts'

/** a snowy pine, 1 m tall: a trunk and `tiers` jagged cones, snow lying on the top of each tier */
function pineGeometry(tiers, { snow = 0.55, green = [0.05, 0.16, 0.09], seed = 1 } = {}) {
  const R = rng(seed), parts = []
  const trunk = new THREE.CylinderGeometry(0.025, 0.04, 0.25, 7)
  trunk.translate(0, 0.12, 0)
  paint(trunk, () => [0.18, 0.1, 0.06])
  parts.push(trunk)
  for (let i = 0; i < tiers; i++) {
    const k = i / tiers
    const r = 0.36 * (1 - k * 0.78), h = 0.34 - k * 0.12, y0 = 0.1 + k * 0.74
    const g = new THREE.ConeGeometry(r, h, 12, 4)
    const p = g.attributes.position
    const jag = Array.from({ length: 13 }, () => 0.78 + R() * 0.35)
    for (let v = 0; v < p.count; v++) {
      const x = p.getX(v), y = p.getY(v), z = p.getZ(v)
      if (y < -h / 2 + 1e-4) {   // the bottom rim: ragged, drooping branch tips
        const a = Math.round(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 12) % 12
        const f = jag[a] * (a % 2 ? 0.86 : 1)
        p.setXYZ(v, x * f, y - (a % 2 ? 0 : 0.035), z * f)
      }
    }
    g.translate(0, y0 + h / 2, 0)
    g.computeVertexNormals()
    const ph = R() * 10
    paint(g, (x, y, z, ny) => {
      // the part of a tier you can see is its lower half: snow lies there in patches, the tips stay green
      const u = (y - y0) / h, a = Math.atan2(z, x)
      const patch = 0.55 + 0.45 * Math.sin(a * 3 + ph) * Math.sin(a * 5 + ph * 2)
      const w = ny < -0.5 ? 0 : Math.min(1, THREE.MathUtils.smoothstep(u, 0.04, 0.22) * snow * 1.8 * patch)
      const d = ny < -0.5 ? 0.3 : 0.8 + 0.6 * u
      return [green[0] * d * (1 - w) + 0.86 * w, green[1] * d * (1 - w) + 0.9 * w, green[2] * d * (1 - w) + 0.98 * w]
    })
    parts.push(g)
  }
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))
}
function paint(g, f) {
  const p = g.attributes.position, nrm = g.attributes.normal, c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i), nrm.getY(i)), i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  g.deleteAttribute('uv')
}

/** the outline of a pine of height H at height y (where its lights and baubles go) */
function rimAt(tiers, y01) {
  let best = 0
  for (let i = 0; i < tiers; i++) {
    const k = i / tiers, r = 0.36 * (1 - k * 0.78), h = 0.34 - k * 0.12, y0 = 0.1 + k * 0.74
    if (y01 >= y0 && y01 <= y0 + h) best = Math.max(best, r * (1 - (y01 - y0) / h))
  }
  return best
}

// built once and shared by every copy of the village
let FOREST = null
function forestData() {
  if (FOREST) return FOREST
  const geo = pineGeometry(5, { seed: 3 })
  const R = rng(11), items = []
  // the reel: one round valley. Explore: a 100 m slice of it that repeats forever along z
  const count = EXPLORE ? (QUALITY === 'low' ? 380 : QUALITY === 'medium' ? 560 : 760) : QUALITY === 'low' ? 900 : QUALITY === 'medium' ? 1500 : 2300
  let guard = 0
  while (items.length < count && guard++ < 200000) {
    let x, z
    if (EXPLORE) {
      x = TREE.x + (R() - 0.5) * 2 * (12 + Math.pow(R(), 0.8) * 150); z = TREE.z + (R() - 0.5) * CHUNK
      if (Math.abs(x - WALK_X) < 4) continue          // keep the way ahead open
    } else {
      const a = R() * Math.PI * 2, r = 12 + Math.pow(R(), 0.7) * 230
      x = TREE.x + Math.cos(a) * r; z = TREE.z + Math.sin(a) * r
    }
    const r = Math.hypot(x - TREE.x, z - TREE.z)
    const dense = r < 34 ? 0.07 : 0.25 + 0.75 * THREE.MathUtils.smoothstep(fbm(x * 0.03, z * 0.03 + 9), 0.3, 0.6)
    if (R() > dense || !clearOf(x, z)) continue
    const h = r < 34 ? 3 + R() * 3.5 : 6 + R() * 9
    items.push([x, z, h, R()])
  }
  const matrices = new Float32Array(items.length * 16), colors = new Float32Array(items.length * 3)
  const o = new THREE.Object3D(), lit = []
  items.forEach(([x, z, h, v], i) => {
    o.position.set(x, heightAt(x, z) - 0.1, z)
    o.rotation.set((v - 0.5) * 0.06, v * 20, (v - 0.5) * 0.06)
    o.scale.set(h * (0.85 + v * 0.3), h, h * (0.85 + v * 0.3))
    o.updateMatrix(); o.matrix.toArray(matrices, i * 16)
    colors.fill(0.85 + v * 0.3, i * 3, i * 3 + 3)
    // a few village trees wear strings of lights
    if (Math.hypot(x - TREE.x, z - TREE.z) < 40 && v < 0.45) lit.push([x, heightAt(x, z) - 0.1, z, h])
  })
  const bulbs = []
  lit.forEach(([x, y, z, h], j) => {
    const col = BULB_COLOURS[j % BULB_COLOURS.length], warm = j % 3 === 0
    for (let s = 0.05; s < 0.92; s += 0.012) {
      const a = s * Math.PI * 2 * 5.5 + j, r = rimAt(5, s) * h * 1.04 + 0.05
      if (r < 0.1) continue
      bulbs.push({ p: [x + Math.cos(a) * r, y + s * h, z + Math.sin(a) * r], c: warm ? BULB_COLOURS[(s * 83) % 6 | 0] : col, size: 0.28, tw: 0.5 })
    }
  })
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })
  return (FOREST = { geo, material, matrices, colors, count: items.length, bulbs })
}

/** the forest: snowy pines on the hills, a few in the village */
export function Forest() {
  const { mesh, lit } = useMemo(() => {
    const F = forestData()
    const m = new THREE.InstancedMesh(F.geo, F.material, F.count)
    m.instanceMatrix.array.set(F.matrices)
    m.instanceColor = new THREE.InstancedBufferAttribute(F.colors, 3)
    m.computeBoundingSphere()
    m.castShadow = true; m.receiveShadow = true
    return { mesh: m, lit: F.bulbs.length ? makeBulbs(F.bulbs) : null }
  }, [])
  return <><primitive object={mesh} />{lit && <primitive object={lit} />}</>
}

const H = 14, TIERS = 8
let BIG = null
function bigTreeParts() {
  if (BIG) return BIG
  {
    const geo = pineGeometry(TIERS, { snow: 0.18, green: [0.04, 0.2, 0.1], seed: 9 })
    // baubles on the branch tips, lights spiralling round
    const R = rng(5), baubles = [], lights = []
    for (let i = 0; i < TIERS; i++) {
      const k = i / TIERS, r = 0.36 * (1 - k * 0.78), y0 = 0.1 + k * 0.74
      const n = Math.round(14 * (1 - k * 0.7))
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2 + i * 0.7 + R() * 0.3
        baubles.push([Math.cos(a) * r * H * 0.92, (y0 + 0.02 + R() * 0.05) * H, Math.sin(a) * r * H * 0.92, (j + i) % 4, 0.16 + R() * 0.08])
      }
    }
    for (let s = 0.04; s < 0.93; s += 0.0016) {
      const a = s * Math.PI * 2 * 9, r = rimAt(TIERS, s) * H * 1.02 + 0.06
      if (r < 0.15) continue
      const j = Math.floor(s * 625)
      lights.push({ p: [Math.cos(a) * r, s * H, Math.sin(a) * r], c: BULB_COLOURS[j % 6], size: 0.36, gate: s, tw: 0.45 })
    }
    // star: a five-pointed shape, extruded
    const sh = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? 0.32 : 0.8
      i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    const star = new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 })
    star.translate(0, 0, -0.09)
    return (BIG = { geo, baubles, lights, star })
  }
}

/** the big Christmas tree in the middle of the village */
export function BigTree() {
  const parts = useMemo(() => {
    const P = bigTreeParts()
    return { ...P, lights: makeBulbs(P.lights), starGlow: makeBulbs([{ p: [0, H + 0.95, 0], c: [3.5, 2.6, 1.2], size: 5.5, gate: 0.97, tw: 0.15 }]) }
  }, [])
  const BAUBLE = [mat('#c8102e', 0.22, 0.6), mat('#e2b04a', 0.2, 0.9), mat('#dfe6f2', 0.15, 0.9), mat('#2848b8', 0.22, 0.6)]
  const starMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.5, 0.38, 0.1), toneMapped: false }), [])
  const star = useRef(), light = useRef()
  useFrame(() => {
    const t = reel.t, l = U.uLights.value
    const pop = sm(LIGHTS_ON + 1.8, LIGHTS_ON + 2.4, t)
    starMat.color.setRGB(0.5 + 4.5 * pop, 0.38 + 3.2 * pop, 0.1 + 1.2 * pop)
    if (star.current) {
      star.current.rotation.y = t * 0.6
      star.current.scale.setScalar(1 + 0.35 * Math.exp(-(((t - LIGHTS_ON - 2.3) / 0.25) ** 2)))
    }
    if (light.current) light.current.intensity = 80 * l + 25 * pop
  })
  const y = heightAt(TREE.x, TREE.z) - 0.15
  return (
    <group position={[TREE.x, y, TREE.z]}>
      <mesh geometry={parts.geo} scale={[H * 1.05, H, H * 1.05]} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.85} />
      </mesh>
      {parts.baubles.map(([x, by, z, c, s], i) => <mesh key={i} geometry={GEO.lowSphere} material={BAUBLE[c]} position={[x, by, z]} scale={s} castShadow />)}
      <primitive object={parts.lights} />
      <mesh ref={star} geometry={parts.star} material={starMat} position-y={H + 0.95} />
      <primitive object={parts.starGlow} />
      <pointLight ref={light} color="#ffb45a" intensity={0} distance={34} decay={1.6} position={[0, 2.2, 7.5]} />
      <Gifts />
    </group>
  )
}

function Gifts() {
  const list = useMemo(() => {
    const R = rng(42), out = [], cols = ['#c8102e', '#1f7a3e', '#2b5bd0', '#e2b04a', '#f2f2f2', '#8a2be2']
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2 + R() * 0.3, r = 3.6 + R() * 1.6
      const s = 0.45 + R() * 0.5
      out.push({ p: [Math.cos(a) * r, s / 2, Math.sin(a) * r], s: [s * (0.9 + R() * 0.5), s, s * (0.9 + R() * 0.4)], ry: R() * 3, c: cols[i % 6], rib: cols[(i + 3) % 6] })
    }
    return out
  }, [])
  return list.map((g, i) => (
    <group key={i} position={g.p} rotation-y={g.ry}>
      <mesh geometry={GEO.box} material={mat(g.c, 0.5)} scale={g.s} castShadow receiveShadow />
      <mesh geometry={GEO.box} material={mat(g.rib, 0.35, 0.4)} scale={[g.s[0] + 0.02, g.s[1] + 0.02, 0.09]} />
      <mesh geometry={GEO.box} material={mat(g.rib, 0.35, 0.4)} scale={[0.09, g.s[1] + 0.02, g.s[2] + 0.02]} />
      <mesh geometry={GEO.torus} material={mat(g.rib, 0.35, 0.4)} position-y={g.s[1] / 2 + 0.06} scale={0.08} rotation-y={0.8} />
    </group>
  ))
}

