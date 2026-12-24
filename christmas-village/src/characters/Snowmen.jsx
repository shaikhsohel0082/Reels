import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { heightAt, sleighPos } from '../world/terrain'
import { SNOWMEN } from '../world/layout'
import { reel, sm } from '../timeline'
import { Ball, Cone, Ring, Stick, mat, useRig, GEO } from './parts'

const SNOW = mat('#f4f7ff', 0.9), COAL = mat('#141418', 0.5), CARROT = mat('#ff7a1a', 0.6), WOOD = mat('#4a2e1c', 0.95)
const _s = new THREE.Vector3()

function Hat({ kind, color }) {
  if (kind === 'top') return (
    <group position={[0, 0.25, 0]} rotation-z={0.12}>
      <mesh geometry={GEO.cyl} material={mat('#16161c', 0.6)} scale={[0.34, 0.03, 0.34]} castShadow />
      <mesh geometry={GEO.cyl} material={mat('#16161c', 0.6)} position-y={0.2} scale={[0.22, 0.4, 0.22]} castShadow />
      <mesh geometry={GEO.cyl} material={mat(color, 0.6)} position-y={0.06} scale={[0.225, 0.07, 0.225]} />
      <Ball m={mat('#2f8a3a', 0.7)} s={0.045} position={[0.2, 0.09, 0.07]} />
      <Ball m={mat('#d01a28', 0.4)} s={0.03} position={[0.21, 0.12, 0.11]} />
    </group>
  )
  if (kind === 'bucket') return (
    <group position={[0, 0.24, 0]} rotation-z={-0.18}>
      <mesh geometry={new THREE.CylinderGeometry(0.2, 0.26, 0.34, 18, 1, true)} material={mat('#9aa3b0', 0.35, 0.8)} castShadow position-y={0.12} />
      <mesh geometry={GEO.cyl} material={mat('#9aa3b0', 0.35, 0.8)} position-y={0.29} scale={[0.2, 0.01, 0.2]} />
    </group>
  )
  return (   // knitted beanie with a pompom
    <group position={[0, 0.12, 0]} rotation-x={-0.12}>
      <Ball m={mat(color, 0.95)} s={[0.305, 0.27, 0.305]} position-y={0.04} />
      <Ring m={mat('#f2f2f2', 1)} r={0.29} tube={1.1} rotation-x={Math.PI / 2} position-y={0.04} />
      <Ball m={mat('#ffffff', 1)} s={0.09} position-y={0.33} />
    </group>
  )
}

function Snowman({ x, z, scale, hat, scarf, facing, seed }) {
  const r = useRig()
  useFrame(() => {
    const t = reel.t, o = r.current
    if (!o.head) return
    // they turn their heads to watch Santa go by, and wave
    sleighPos(t, _s)
    const dx = _s.x - x, dz = _s.z - z, dist = Math.hypot(dx, dz)
    const near = sm(32, 14, dist) * (_s.y - heightAt(x, z) < 6 ? 1 : 0.4)
    let yaw = Math.atan2(dx, dz) - facing
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw))
    o.head.rotation.y = THREE.MathUtils.clamp(yaw, -1.1, 1.1) * near + Math.sin(t * 0.7 + seed) * 0.12 * (1 - near)
    o.head.rotation.z = Math.sin(t * 0.9 + seed * 2) * 0.05
    const wave = 0.25 + 0.75 * near
    o.armR.rotation.z = -0.6 - wave * (0.55 + 0.4 * Math.sin(t * (5 + seed) + seed))
    o.armL.rotation.z = 0.35 + Math.sin(t * 1.3 + seed) * 0.08
    o.scarf.rotation.x = 0.15 + Math.sin(t * 2.2 + seed) * 0.08
  })
  return (
    <group position={[x, heightAt(x, z) - 0.06, z]} rotation-y={facing} scale={scale}>
      <Ball m={SNOW} s={[0.6, 0.55, 0.6]} position-y={0.45} receiveShadow />
      <Ball m={SNOW} s={0.43} position-y={1.18} receiveShadow />
      {[1.35, 1.18, 1.0].map((y, i) => <Ball key={i} m={COAL} s={0.045} position={[0, y, Math.sqrt(Math.max(0, 0.43 ** 2 - (y - 1.18) ** 2)) + 0.005]} />)}
      {/* arms */}
      <group ref={r.R('armR')} position={[-0.36, 1.3, 0]}>
        <Stick a={[0, 0, 0]} b={[-0.75, 0, 0.05]} r={0.025} r2={0.015} m={WOOD} />
        <Stick a={[-0.55, 0, 0.03]} b={[-0.72, 0.14, 0.02]} r={0.014} m={WOOD} />
        <Stick a={[-0.62, 0, 0.04]} b={[-0.8, -0.09, 0.1]} r={0.012} m={WOOD} />
      </group>
      <group ref={r.R('armL')} position={[0.36, 1.3, 0]}>
        <Stick a={[0, 0, 0]} b={[0.72, 0.05, 0.1]} r={0.025} r2={0.015} m={WOOD} />
        <Stick a={[0.52, 0.04, 0.07]} b={[0.68, 0.2, 0.05]} r={0.014} m={WOOD} />
      </group>
      {/* scarf */}
      <group position-y={1.55}>
        <Ring m={mat(scarf, 0.95)} r={0.27} tube={1.3} rotation-x={Math.PI / 2} />
        <group ref={r.R('scarf')} position={[0.16, -0.02, 0.2]}>
          <mesh geometry={GEO.box} material={mat(scarf, 0.95)} position={[0, -0.2, 0]} scale={[0.12, 0.42, 0.05]} castShadow />
        </group>
      </group>
      <group ref={r.R('head')} position-y={1.85}>
        <Ball m={SNOW} s={0.3} receiveShadow />
        <Ball m={COAL} s={0.035} position={[0.1, 0.07, 0.265]} />
        <Ball m={COAL} s={0.035} position={[-0.1, 0.07, 0.265]} />
        <Cone m={CARROT} r={0.05} h={0.34} position={[0, 0, 0.44]} rotation-x={Math.PI / 2} />
        {[-2, -1, 0, 1, 2].map((i) => <Ball key={i} m={COAL} s={0.022} position={[i * 0.06, -0.12 + Math.abs(i) * 0.025, 0.27 - Math.abs(i) * 0.012]} />)}
        <Hat kind={hat} color={scarf} />
      </group>
    </group>
  )
}

export default function Snowmen() {
  return SNOWMEN.map(([x, z, scale, hat, scarf, facing], i) => <Snowman key={i} x={x} z={z} scale={scale} hat={hat} scarf={scarf} facing={facing} seed={i + 1} />)
}
