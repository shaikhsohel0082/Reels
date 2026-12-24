import { useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { routePoint, sleighS, flyingAt } from '../world/terrain'
import { reel, sm } from '../timeline'
import { Ball, Box, Cone, Ring, Stick, mat, glow, useRig, GEO } from './parts'

const RED = mat('#b5101c', 0.38, 0.15), GOLD = mat('#e2b04a', 0.25, 0.9), FUR = mat('#fbf8f2', 1), SKIN = mat('#f2c4a6', 0.7)
const BLACK = mat('#151214', 0.45), SANTA = mat('#c4121d', 0.75), SACK = mat('#8a5a32', 0.95)

/** a reindeer facing +z. `phase` drives the gallop (measured in metres travelled). */
export function Reindeer({ rig, coat = '#7a5230', antlers = 1, rudolph = false }) {
  const C = mat(coat, 0.9), LIGHT = mat('#d9c2a0', 0.95), DARK = mat('#3a2616', 0.9), HOOF = mat('#1d1512', 0.6), ANT = mat('#cdb48c', 0.8)
  const leg = (k, x, z) => (
    <group ref={rig.R(k)} position={[x, 1.0, z]}>
      <Stick a={[0, 0.05, 0]} b={[0, -0.5, 0.02]} r={0.07} r2={0.05} m={C} />
      <Stick a={[0, -0.5, 0.02]} b={[0, -0.92, -0.02]} r={0.045} r2={0.035} m={DARK} />
      <Ball m={HOOF} s={[0.05, 0.04, 0.06]} position={[0, -0.95, 0]} />
    </group>
  )
  const antler = (s) => (
    <group position={[s * 0.08, 0.16, -0.05]} rotation={[-0.3, 0, s * 0.35]} scale={antlers}>
      <Stick a={[0, 0, 0]} b={[s * 0.12, 0.38, -0.08]} r={0.022} r2={0.014} m={ANT} />
      <Stick a={[s * 0.12, 0.38, -0.08]} b={[s * 0.06, 0.62, -0.2]} r={0.014} r2={0.008} m={ANT} />
      <Stick a={[s * 0.05, 0.16, -0.03]} b={[s * 0.02, 0.32, 0.12]} r={0.013} r2={0.007} m={ANT} />
      <Stick a={[s * 0.11, 0.34, -0.07]} b={[s * 0.25, 0.52, 0.02]} r={0.012} r2={0.006} m={ANT} />
      <Stick a={[s * 0.09, 0.5, -0.13]} b={[s * 0.2, 0.66, -0.06]} r={0.01} r2={0.005} m={ANT} />
    </group>
  )
  return (
    <group ref={rig.R('body')}>
      <Ball m={C} s={[0.3, 0.32, 0.68]} position={[0, 1.12, 0]} />
      <Ball m={LIGHT} s={[0.24, 0.2, 0.5]} position={[0, 1.0, 0.02]} />
      <Ball m={C} s={[0.27, 0.3, 0.3]} position={[0, 1.18, -0.42]} />
      <Ball m={FUR} s={[0.08, 0.1, 0.06]} position={[0, 1.3, -0.7]} />
      {leg('fl', 0.14, 0.42)}{leg('fr', -0.14, 0.42)}{leg('bl', 0.15, -0.42)}{leg('br', -0.15, -0.42)}
      {/* collar with golden bells */}
      <Ring m={mat('#9c1420', 0.6)} r={0.21} tube={0.9} position={[0, 1.36, 0.5]} rotation-x={1.0} />
      {[-0.14, 0, 0.14].map((x) => <Ball key={x} m={GOLD} s={0.04} position={[x, 1.24, 0.62 - Math.abs(x) * 0.3]} />)}
      <group ref={rig.R('neck')} position={[0, 1.32, 0.52]}>
        <Stick a={[0, 0, 0]} b={[0, 0.42, 0.2]} r={0.13} r2={0.1} m={C} />
        <group ref={rig.R('head')} position={[0, 0.48, 0.24]}>
          <Ball m={C} s={[0.13, 0.13, 0.18]} />
          <Ball m={LIGHT} s={[0.09, 0.085, 0.14]} position={[0, -0.04, 0.15]} />
          {rudolph
            ? <><Ball m={glow(6, 0.25, 0.2)} s={0.055} position={[0, -0.01, 0.3]} /><pointLight color="#ff3020" intensity={3} distance={4} position={[0, 0, 0.42]} /></>
            : <Ball m={BLACK} s={0.04} position={[0, -0.01, 0.29]} />}
          <Ball m={BLACK} s={0.025} position={[0.085, 0.04, 0.08]} />
          <Ball m={BLACK} s={0.025} position={[-0.085, 0.04, 0.08]} />
          <Ball m={C} s={[0.03, 0.07, 0.02]} position={[0.13, 0.08, -0.04]} rotation-z={-0.9} />
          <Ball m={C} s={[0.03, 0.07, 0.02]} position={[-0.13, 0.08, -0.04]} rotation-z={0.9} />
          {antlers > 0 && <>{antler(1)}{antler(-1)}</>}
        </group>
      </group>
    </group>
  )
}

/** gallop: legs swing in pairs, the body rocks. `p` is the stride phase (radians). */
export function gallop(o, p, amount = 1) {
  if (!o.body) return
  const a = amount
  o.fl.rotation.x = Math.sin(p) * 0.75 * a
  o.fr.rotation.x = Math.sin(p + 0.5) * 0.75 * a
  o.bl.rotation.x = Math.sin(p + Math.PI) * 0.7 * a
  o.br.rotation.x = Math.sin(p + Math.PI + 0.5) * 0.7 * a
  o.body.position.y = Math.abs(Math.sin(p)) * 0.12 * a
  o.body.rotation.x = Math.cos(p) * 0.07 * a
  o.neck.rotation.x = -0.2 + Math.cos(p) * 0.12 * a
}

function SantaInSleigh({ rig }) {
  const body = useMemo(() => {
    // the sleigh's side profile, extruded across its width
    const s = new THREE.Shape()
    s.moveTo(-1.35, 0.35); s.lineTo(-1.35, 1.35)
    s.bezierCurveTo(-1.35, 1.75, -0.9, 1.8, -0.85, 1.45)
    s.bezierCurveTo(-0.8, 1.05, -0.5, 0.95, 0.1, 0.95)
    s.bezierCurveTo(0.7, 0.95, 0.9, 1.0, 1.05, 1.25)
    s.bezierCurveTo(1.2, 1.5, 1.55, 1.45, 1.45, 1.1)
    s.bezierCurveTo(1.35, 0.7, 1.1, 0.35, 0.8, 0.35)
    s.lineTo(-1.35, 0.35)
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 18 })
    g.translate(0, 0, -0.6); g.rotateY(-Math.PI / 2)
    return g
  }, [])
  const runner = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([[0, 0.08, -1.6], [0, 0.05, -0.8], [0, 0.05, 0.6], [0, 0.12, 1.35], [0, 0.45, 1.75], [0, 0.78, 1.65], [0, 0.72, 1.4]].map((p) => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(c, 60, 0.05, 8, false)
  }, [])
  return (
    <group>
      <mesh geometry={body} material={RED} castShadow />
      {/* gold trim and seat */}
      <Box m={GOLD} s={[1.42, 0.06, 0.06]} position={[0, 0.97, 0.15]} />
      <Box m={mat('#5a0f16', 0.9)} s={[1.1, 0.18, 0.9]} position={[0, 1.02, -0.45]} />
      {[0.66, -0.66].map((x) => (
        <group key={x} position-x={x}>
          <mesh geometry={runner} material={GOLD} castShadow />
          <Stick a={[0, 0.08, -1.0]} b={[0, 0.4, -1.0]} r={0.035} m={GOLD} />
          <Stick a={[0, 0.06, 0.3]} b={[0, 0.4, 0.3]} r={0.035} m={GOLD} />
        </group>
      ))}
      {/* a lantern on the front of the sleigh lights Santa and the snow */}
      <Stick a={[0.62, 0.9, 1.05]} b={[0.62, 1.75, 1.15]} r={0.03} m={GOLD} />
      <Box m={glow(4.5, 2.6, 1.0)} s={[0.16, 0.2, 0.16]} position={[0.62, 1.85, 1.15]} />
      <pointLight color="#ffb060" intensity={10} distance={10} decay={1.4} position={[0.62, 1.95, 1.4]} />
      {/* the sack of presents */}
      <Ball m={SACK} s={[0.55, 0.6, 0.5]} position={[0, 1.55, -0.95]} />
      <Box m={mat('#1f7a3e', 0.6)} s={0.32} position={[0.22, 2.05, -0.95]} rotation={[0.3, 0.5, 0.2]} />
      <Box m={mat('#2b5bd0', 0.6)} s={0.26} position={[-0.2, 2.0, -0.8]} rotation={[-0.2, 0.3, -0.3]} />
      <Box m={GOLD} s={0.22} position={[0.0, 2.15, -1.1]} rotation={[0.1, 0.9, 0.1]} />
      {/* Santa */}
      <group position={[0, 1.05, -0.2]}>
        <Ball m={SANTA} s={[0.42, 0.48, 0.4]} position-y={0.48} />
        <Ring m={BLACK} r={0.36} tube={0.8} position-y={0.36} rotation-x={Math.PI / 2} scale={[0.39, 0.39, 0.3]} />
        <Box m={GOLD} s={[0.12, 0.1, 0.04]} position={[0, 0.36, 0.39]} />
        <Box m={FUR} s={[0.08, 0.6, 0.05]} position={[0, 0.55, 0.36]} />
        {/* legs to the front of the sleigh, black boots */}
        {[0.16, -0.16].map((x) => <group key={x}>
          <Stick a={[x, 0.15, 0.15]} b={[x, 0.12, 0.65]} r={0.1} m={SANTA} />
          <Ball m={BLACK} s={[0.1, 0.12, 0.15]} position={[x, 0.05, 0.75]} />
        </group>)}
        {/* left arm holds the reins, right arm waves */}
        <group position={[0.38, 0.75, 0.05]} rotation={[-0.9, 0, 0.3]}>
          <Stick a={[0, 0, 0]} b={[0.05, -0.45, 0]} r={0.09} r2={0.08} m={SANTA} />
          <Ball m={FUR} s={0.09} position={[0.05, -0.47, 0]} />
          <Ball m={BLACK} s={0.08} position={[0.05, -0.56, 0]} />
        </group>
        <group ref={rig.R('wave')} position={[-0.38, 0.78, 0.05]}>
          <Stick a={[0, 0, 0]} b={[-0.1, 0.45, 0.05]} r={0.09} r2={0.08} m={SANTA} />
          <Ball m={FUR} s={0.09} position={[-0.1, 0.47, 0.05]} />
          <Ball m={BLACK} s={0.085} position={[-0.11, 0.56, 0.06]} />
        </group>
        {/* head */}
        <group ref={rig.R('head')} position-y={1.08}>
          <Ball m={SKIN} s={0.2} />
          <Ball m={FUR} s={[0.22, 0.24, 0.15]} position={[0, -0.14, 0.09]} />
          <Ball m={FUR} s={[0.15, 0.05, 0.05]} position={[0, -0.04, 0.19]} />
          <Ball m={mat('#e8a08a', 0.6)} s={0.045} position={[0, 0.01, 0.2]} />
          <Ball m={BLACK} s={0.022} position={[0.07, 0.06, 0.17]} />
          <Ball m={BLACK} s={0.022} position={[-0.07, 0.06, 0.17]} />
          <Ring m={FUR} r={0.19} tube={1.1} position-y={0.1} rotation-x={Math.PI / 2 + 0.2} />
          <Cone m={SANTA} r={0.18} h={0.42} position={[0, 0.3, -0.08]} rotation-x={-0.55} />
          <Ball m={FUR} s={0.07} position={[0, 0.46, -0.24]} />
        </group>
      </group>
    </group>
  )
}

// the team, as distances in front of the sleigh along the route, and sideways offsets
const TEAM = [[4.0, 0.55], [4.0, -0.55], [6.4, 0.55], [6.4, -0.55], [8.8, 0, true]]
const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _m = new THREE.Matrix4(), _up = new THREE.Vector3(0, 1, 0), _side = new THREE.Vector3(), _zero = new THREE.Vector3()

// explore: Santa circles in the sky round wherever you are
const ORBIT = { c: new THREE.Vector3(), R: 46, ready: false }
function orbitPoint(s, out) {
  const a = s / ORBIT.R
  return out.set(ORBIT.c.x + Math.cos(a) * ORBIT.R, ORBIT.c.y + 17 + Math.sin(a * 2) * 6, ORBIT.c.z + Math.sin(a) * ORBIT.R)
}

function place(obj, s, side, at = routePoint) {
  at(s, _p); at(s + 0.6, _q)
  const fwd = _q.sub(_p).normalize()
  _side.crossVectors(_up, fwd).normalize()
  _p.addScaledVector(_side, side)
  obj.position.copy(_p)
  _m.lookAt(fwd, _zero, _up)
  obj.quaternion.setFromRotationMatrix(_m)
  return obj.position
}

/** Santa's sleigh and his reindeer, travelling along the route at sleighS(t) */
export default function Sleigh({ explore = false }) {
  const { camera } = useThree()
  const sleigh = useRig()
  const rigs = TEAM.map(() => useRig())    // fixed length: safe to call in a map
  const reins = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(10 * 2 * 3), 3))
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#d8a640' }))
    l.frustumCulled = false
    return l
  }, [])
  useFrame(() => {
    const t = reel.t, s = explore ? t * 15 : sleighS(t)
    const o = sleigh.current
    if (!o.root) return
    const at = explore ? orbitPoint : routePoint
    if (explore) {   // the circle's centre drifts after you as you walk
      if (!ORBIT.ready) { ORBIT.c.copy(camera.position); ORBIT.ready = true }
      ORBIT.c.lerp(camera.position, 0.01)
    }
    const fly = explore ? 1 : flyingAt(s)
    place(o.root, s, 0, at)
    o.root.position.y += 0.02
    o.root.rotation.z += Math.sin(t * 7) * 0.015 * (1 - fly) + Math.sin(t * 1.6) * 0.05 * fly
    const speed = explore ? 15 : Math.abs(sleighS(t + 0.05) - s) / 0.05
    // Santa waves as he passes the camera, and when he flies past the moon
    const wv = explore ? Math.max(0, Math.sin(t * 0.7)) : Math.max(sm(8.6, 9.4, t) * (1 - sm(11.6, 12.4, t)), sm(15.6, 16.2, t))
    o.wave.rotation.set(0.1, 0, 0.2 + wv * (0.35 + 0.45 * Math.sin(t * 9)))
    o.head.rotation.y = 0.35 * wv + Math.sin(t * 2) * 0.05
    const P = reins.geometry.attributes.position
    let k = 0
    const pin = (v) => { P.setXYZ(k++, v.x, v.y, v.z) }
    const front = new THREE.Vector3(0, 1.0, 1.3).applyMatrix4(o.root.matrixWorld.compose(o.root.position, o.root.quaternion, o.root.scale))
    const prev = [front, front]
    TEAM.forEach(([d, side], i) => {
      const r = rigs[i].current
      if (!r.root) return
      place(r.root, s + d, side, at)
      gallop(r, (s + d) * 1.35 + i * 0.6, Math.min(1, speed / 6) * (1 - 0.3 * fly))
      const harness = r.root.position.clone().add(new THREE.Vector3(0, 1.25, 0))
      const lane = side >= 0 ? 0 : 1
      if (i < 4) { pin(prev[lane]); pin(harness); prev[lane] = harness }
      else { pin(prev[0]); pin(harness); pin(prev[1]); pin(harness) }
    })
    P.needsUpdate = true
    reins.geometry.setDrawRange(0, k)
  })
  return (
    <>
      <group ref={sleigh.R('root')}><SantaInSleigh rig={sleigh} /></group>
      {TEAM.map(([, , rudolph], i) => (
        <group key={i} ref={rigs[i].R('root')}><Reindeer rig={rigs[i]} rudolph={!!rudolph} antlers={rudolph ? 0.8 : 1} /></group>
      ))}
      <primitive object={reins} />
    </>
  )
}
