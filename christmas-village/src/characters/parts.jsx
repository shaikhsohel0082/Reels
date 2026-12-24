// A tiny kit for building characters out of spheres, sticks and cones.
import { useMemo } from 'react'
import * as THREE from 'three'

export const GEO = {
  sphere: new THREE.SphereGeometry(1, 20, 14),
  lowSphere: new THREE.SphereGeometry(1, 10, 8),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
  cone: new THREE.ConeGeometry(1, 1, 16),
  box: new THREE.BoxGeometry(1, 1, 1),
  torus: new THREE.TorusGeometry(1, 0.22, 10, 28),
}

const cache = new Map()
/** a shared standard material per colour */
export function mat(color, roughness = 0.8, metalness = 0) {
  const k = `${color}|${roughness}|${metalness}`
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness, metalness }))
  return cache.get(k)
}
/** an unlit glowing material: values above 1 bloom */
export function glow(r, g, b) {
  const k = `glow|${r}|${g}|${b}`
  if (!cache.has(k)) cache.set(k, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(r, g, b), toneMapped: false, fog: false }))
  return cache.get(k)
}

export const Ball = ({ m, s = 1, ...p }) => <mesh geometry={GEO.sphere} material={m} scale={s} castShadow {...p} />
export const Box = ({ m, s = 1, ...p }) => <mesh geometry={GEO.box} material={m} scale={s} castShadow {...p} />
export const Cone = ({ m, r = 1, h = 1, ...p }) => <mesh geometry={GEO.cone} material={m} scale={[r, h, r]} castShadow {...p} />
export const Ring = ({ m, r = 1, tube = 1, ...p }) => <mesh geometry={GEO.torus} material={m} scale={[r, r, r * tube]} castShadow {...p} />

const _up = new THREE.Vector3(0, 1, 0)
/** a round stick from point a to point b */
export function Stick({ a, b, r = 0.05, r2, m }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A)
    return { pos: A.add(B).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(_up, d.clone().normalize()), len: d.length() }
  }, [a[0], a[1], a[2], b[0], b[1], b[2]])
  const g = useMemo(() => (r2 === undefined ? GEO.cyl : new THREE.CylinderGeometry(r2 / r, 1, 1, 10)), [r, r2])
  return <mesh geometry={g} material={m} position={pos} quaternion={quat} scale={[r, len, r]} castShadow />
}

/** reads named refs: <group ref={R('head')}> -> r.current.head */
export function useRig() {
  return useMemo(() => {
    const o = { current: {} }
    o.R = (k) => (v) => { o.current[k] = v }
    return o
  }, [])
}
