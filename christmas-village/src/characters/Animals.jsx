import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { heightAt } from '../world/terrain'
import { POND } from '../world/layout'
import { reel, sm } from '../timeline'
import { Ball, Cone, Stick, mat, useRig } from './parts'
import { Reindeer, gallop } from './Sleigh'

const BLACK = mat('#121214', 0.4), WHITE = mat('#f7f8fc', 1), PINK = mat('#e9a3ad', 0.8)

/* ---------------- snow hares: hop in little loops, sit up and look around ---------------- */
function Hare({ cx, cz, rad, seed }) {
  const r = useRig()
  useFrame(() => {
    const t = reel.t + seed * 3.1, o = r.current
    if (!o.root) return
    const P = 1.5 + (seed % 3) * 0.25, n = Math.floor(t / P), f = (t % P) / P
    const hop = Math.min(1, f / 0.32)                      // hop for the first third, then sit
    const e = hop * hop * (3 - 2 * hop), dir = seed % 2 ? 1 : -1
    const a = (n + e) * 0.55 * dir + seed
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad
    o.root.position.set(x, heightAt(x, z) + Math.sin(Math.PI * hop) * 0.28 * (hop < 1 ? 1 : 0), z)
    o.root.rotation.y = Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir)
    o.body.rotation.x = hop < 1 ? Math.sin(Math.PI * 2 * hop) * -0.3 : -0.15 * Math.sin(Math.PI * Math.min(1, (f - 0.32) / 0.68))
    o.head.rotation.y = hop < 1 ? 0 : Math.sin(t * 1.7) * 0.5
    o.earL.rotation.x = -0.2 + Math.sin(t * 3.1) * 0.12; o.earR.rotation.x = -0.2 + Math.sin(t * 2.6 + 1) * 0.12
    o.legs.rotation.x = hop < 1 ? Math.sin(Math.PI * hop) * 1.1 : 0
  })
  return (
    <group ref={r.R('root')} scale={1.5}>
      <group ref={r.R('body')}>
        <Ball m={WHITE} s={[0.15, 0.15, 0.2]} position={[0, 0.17, -0.03]} />
        <Ball m={WHITE} s={[0.12, 0.13, 0.12]} position={[0, 0.21, 0.1]} />
        <group ref={r.R('legs')} position={[0, 0.08, -0.08]}>
          <Ball m={WHITE} s={[0.04, 0.03, 0.09]} position={[0.08, -0.05, 0.04]} />
          <Ball m={WHITE} s={[0.04, 0.03, 0.09]} position={[-0.08, -0.05, 0.04]} />
        </group>
        <Ball m={WHITE} s={0.055} position={[0, 0.21, -0.23]} />
        <group ref={r.R('head')} position={[0, 0.31, 0.16]}>
          <Ball m={WHITE} s={[0.09, 0.085, 0.1]} />
          <Ball m={PINK} s={0.014} position={[0, -0.01, 0.1]} />
          <Ball m={BLACK} s={0.019} position={[0.055, 0.02, 0.055]} />
          <Ball m={BLACK} s={0.019} position={[-0.055, 0.02, 0.055]} />
          <group ref={r.R('earL')} position={[0.03, 0.06, -0.02]}><Ball m={WHITE} s={[0.026, 0.1, 0.014]} position-y={0.09} /><Ball m={BLACK} s={[0.02, 0.02, 0.012]} position-y={0.18} /></group>
          <group ref={r.R('earR')} position={[-0.03, 0.06, -0.02]}><Ball m={WHITE} s={[0.026, 0.1, 0.014]} position-y={0.09} /><Ball m={BLACK} s={[0.02, 0.02, 0.012]} position-y={0.18} /></group>
        </group>
      </group>
    </group>
  )
}

/* ---------------- red foxes: trot round in a loop, bushy tail swaying ---------------- */
const FOX = mat('#d8641c', 0.85), FOXW = mat('#f4eee6', 0.95)
function Fox({ cx, cz, rx, rz, seed }) {
  const r = useRig()
  useFrame(() => {
    const t = reel.t, o = r.current
    if (!o.root) return
    const sg = seed % 2 ? 1 : -1, a = t * 0.32 * sg + seed
    const x = cx + Math.cos(a) * rx, z = cz + Math.sin(a) * rz
    o.root.position.set(x, heightAt(x, z), z)
    o.root.rotation.y = Math.atan2(-Math.sin(a) * rx * sg, Math.cos(a) * rz * sg)
    const p = t * 11 + seed
    o.fl.rotation.x = Math.sin(p) * 0.6; o.br.rotation.x = Math.sin(p) * 0.6
    o.fr.rotation.x = -Math.sin(p) * 0.6; o.bl.rotation.x = -Math.sin(p) * 0.6
    o.body.position.y = Math.abs(Math.cos(p)) * 0.025
    o.tail.rotation.y = Math.sin(t * 3 + seed) * 0.35
    o.head.rotation.y = Math.sin(t * 0.8 + seed) * 0.3
  })
  const leg = (k, x, z) => <group ref={r.R(k)} position={[x, 0.32, z]}><Stick a={[0, 0, 0]} b={[0, -0.3, 0]} r={0.03} m={FOX} /><Ball m={BLACK} s={[0.035, 0.03, 0.05]} position={[0, -0.31, 0.02]} /></group>
  return (
    <group ref={r.R('root')} scale={1.15}>
      <group ref={r.R('body')}>
        <Ball m={FOX} s={[0.13, 0.13, 0.3]} position={[0, 0.38, 0]} />
        <Ball m={FOXW} s={[0.09, 0.08, 0.2]} position={[0, 0.33, 0.06]} />
        {leg('fl', 0.07, 0.18)}{leg('fr', -0.07, 0.18)}{leg('bl', 0.07, -0.18)}{leg('br', -0.07, -0.18)}
        <group ref={r.R('tail')} position={[0, 0.42, -0.28]} rotation-x={0.9}>
          <Ball m={FOX} s={[0.08, 0.08, 0.22]} position={[0, 0, -0.18]} />
          <Ball m={FOXW} s={0.055} position={[0, -0.01, -0.38]} />
        </group>
        <group ref={r.R('head')} position={[0, 0.5, 0.3]}>
          <Ball m={FOX} s={[0.1, 0.09, 0.1]} />
          <Ball m={FOXW} s={[0.07, 0.05, 0.06]} position={[0, -0.04, 0.05]} />
          <Cone m={FOX} r={0.045} h={0.14} position={[0, -0.01, 0.15]} rotation-x={Math.PI / 2} />
          <Ball m={BLACK} s={0.018} position={[0, -0.01, 0.22]} />
          <Ball m={BLACK} s={0.014} position={[0.05, 0.03, 0.08]} />
          <Ball m={BLACK} s={0.014} position={[-0.05, 0.03, 0.08]} />
          <Cone m={FOX} r={0.04} h={0.1} position={[0.05, 0.1, -0.01]} />
          <Cone m={FOX} r={0.04} h={0.1} position={[-0.05, 0.1, -0.01]} />
        </group>
      </group>
    </group>
  )
}

/* ---------------- penguins: a little line waddling round the frozen pond ---------------- */
const PBLACK = mat('#1a1d26', 0.5), PWHITE = mat('#f5f5f2', 0.8), BEAK = mat('#f0a020', 0.5)
function Penguin({ i, n }) {
  const r = useRig()
  useFrame(() => {
    const t = reel.t, o = r.current
    if (!o.root) return
    const a = -t * 0.12 - i * 0.16 + 1.0, rad = POND.r + 1.3
    const x = POND.x + Math.cos(a) * rad, z = POND.z + Math.sin(a) * rad
    const w = t * 6.5 + i * 1.3
    o.root.position.set(x, heightAt(x, z) + Math.abs(Math.sin(w)) * 0.04, z)
    o.root.rotation.set(0, Math.atan2(Math.sin(a), -Math.cos(a)), Math.sin(w) * 0.16)
    o.fl.rotation.z = 0.3 + Math.sin(w * 2) * 0.25 * (i === n - 1 ? 2.2 : 1)
    o.fr.rotation.z = -0.3 - Math.sin(w * 2) * 0.25 * (i === n - 1 ? 2.2 : 1)
  })
  const s = i === 0 ? 1.15 : 0.75 + (i % 2) * 0.12
  return (
    <group ref={r.R('root')} scale={s}>
      <Ball m={PBLACK} s={[0.22, 0.34, 0.2]} position-y={0.34} />
      <Ball m={PWHITE} s={[0.17, 0.27, 0.12]} position={[0, 0.32, 0.1]} />
      <Ball m={PBLACK} s={0.15} position-y={0.72} />
      <Ball m={PWHITE} s={[0.035, 0.04, 0.02]} position={[0.06, 0.75, 0.12]} />
      <Ball m={PWHITE} s={[0.035, 0.04, 0.02]} position={[-0.06, 0.75, 0.12]} />
      <Ball m={BLACK} s={0.015} position={[0.06, 0.75, 0.14]} />
      <Ball m={BLACK} s={0.015} position={[-0.06, 0.75, 0.14]} />
      <Cone m={BEAK} r={0.035} h={0.1} position={[0, 0.69, 0.17]} rotation-x={Math.PI / 2} />
      {i === 0 && <><Cone m={mat('#c4121d', 0.7)} r={0.11} h={0.2} position={[0, 0.9, -0.02]} rotation-z={0.3} /><Ball m={WHITE} s={0.035} position={[-0.06, 0.98, -0.02]} /></>}
      <group ref={r.R('fl')} position={[0.2, 0.5, 0]}><Ball m={PBLACK} s={[0.04, 0.17, 0.08]} position-y={-0.14} /></group>
      <group ref={r.R('fr')} position={[-0.2, 0.5, 0]}><Ball m={PBLACK} s={[0.04, 0.17, 0.08]} position-y={-0.14} /></group>
      <Ball m={BEAK} s={[0.06, 0.02, 0.08]} position={[0.08, 0.01, 0.06]} />
      <Ball m={BEAK} s={[0.06, 0.02, 0.08]} position={[-0.08, 0.01, 0.06]} />
    </group>
  )
}

/* ---------------- deer at the edge of the forest: graze, look up, wander ---------------- */
function Deer({ x, z, ry, seed, antlers, coat }) {
  const r = useRig()
  useFrame(() => {
    const t = reel.t + seed * 4, o = r.current
    if (!o.root) return
    const graze = sm(-0.2, 0.4, Math.sin(t * 0.45))
    gallop(o, 0, 0)
    o.neck.rotation.x = -0.15 + 1.25 * graze
    o.head.rotation.x = 0.35 * graze
    o.head.rotation.y = (1 - graze) * Math.sin(t * 1.3) * 0.5
  })
  return (
    <group position={[x, heightAt(x, z), z]} rotation-y={ry} scale={0.95}>
      <group ref={r.R('root')}><Reindeer rig={r} coat={coat} antlers={antlers} /></group>
    </group>
  )
}

export default function Animals() {
  return (
    <>
      {[[3, 19, 1.4], [14, 25, 1.8], [-3, -3, 1.2], [-19, 17, 1.6], [16, -9, 1.3], [-12, -18, 1.5], [6, 30, 1.0]].map(([x, z, rad], i) => <Hare key={'h' + i} cx={x} cz={z} rad={rad} seed={i + 1} />)}
      <Fox cx={-24} cz={-19} rx={6} rz={4} seed={1} />
      <Fox cx={27} cz={9} rx={3.5} rz={5} seed={2} />
      <Fox cx={-8} cz={-38} rx={5} rz={3} seed={3} />
      {Array.from({ length: 6 }, (_, i) => <Penguin key={'p' + i} i={i} n={6} />)}
      <Deer x={-31} z={-26} ry={0.8} seed={1} antlers={1.1} coat="#8a6038" />
      <Deer x={-27} z={-29.5} ry={0.3} seed={2} antlers={0} coat="#9a6e44" />
      <Deer x={27} z={-36} ry={-0.6} seed={3} antlers={1.0} coat="#7e5634" />
      <Deer x={30} z={-31} ry={-1.2} seed={4} antlers={0} coat="#a0764a" />
    </>
  )
}
