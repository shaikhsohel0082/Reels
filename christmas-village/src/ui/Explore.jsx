import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { heightAt, TREE, chunkOf, viewDir } from '../world/terrain'
import { CABINS, SNOWMEN } from '../world/layout'
import { CHUNK, WALK_X } from '../timeline'

/** where you are, shared with the sleigh (it circles above you) and the HUD */
const START = 34 - (parseFloat(new URLSearchParams(window.location.search).get('walk')) || 0)   // ?walk=500 starts 500 m in
export const walker = { x: WALK_X, z: START, yaw: 0, pitch: 0.12, yawT: 0, pitchT: 0.12, v: 0, touched: false }

const MAX_SPEED = 26, KEYS = new Set()
// things you cannot walk through, in village coordinates: [x, z, radius]
const SOLID = [[TREE.x, TREE.z, 7], ...CABINS.map(([x, z, , s]) => [x, z, 4.8 * s]), ...SNOWMEN.map(([x, z, s]) => [x, z, 1.3 * s])]

/**
 * Explore mode: scroll (or W/S, arrow keys) to walk forward and back, drag to look around,
 * A/D to turn. The village repeats every 100 m, so the walk never ends.
 */
export function ExploreCamera() {
  const { camera, gl } = useThree()
  useEffect(() => {
    const el = gl.domElement
    const touch = () => { if (!walker.touched) { walker.touched = true; document.getElementById('x-hint')?.classList.add('gone') } }
    const onWheel = (e) => {
      e.preventDefault(); touch()
      const d = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY
      walker.v = THREE.MathUtils.clamp(walker.v - d * 0.025, -MAX_SPEED, MAX_SPEED)   // scroll up: forward, scroll down: back
    }
    let drag = null
    const onDown = (e) => { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; touch() }
    const onMove = (e) => {
      if (!drag) return
      walker.yawT += (e.clientX - drag.x) * 0.0035
      walker.pitchT = THREE.MathUtils.clamp(walker.pitchT - (e.clientY - drag.y) * 0.0028, -0.45, 0.75)
      drag = { x: e.clientX, y: e.clientY }
    }
    const onUp = () => { drag = null; el.style.cursor = 'grab' }
    const onKey = (e) => { if (e.type === 'keydown') { KEYS.add(e.key.toLowerCase()); touch() } else KEYS.delete(e.key.toLowerCase()) }
    el.style.cursor = 'grab'
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove); el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp)
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey)
    }
  }, [gl])

  useFrame((_, dtRaw) => {
    const dt = Math.min(Math.max(dtRaw, 0), 0.05), w = walker
    const k = (...names) => names.some((n) => KEYS.has(n))
    if (k('w', 'arrowup')) w.v = Math.min(MAX_SPEED, w.v + 40 * dt)
    if (k('s', 'arrowdown')) w.v = Math.max(-MAX_SPEED, w.v - 40 * dt)
    if (k('a', 'arrowleft')) w.yawT -= 1.4 * dt
    if (k('d', 'arrowright')) w.yawT += 1.4 * dt
    w.yaw += (w.yawT - w.yaw) * Math.min(1, dt * 8)
    w.pitch += (w.pitchT - w.pitch) * Math.min(1, dt * 8)
    // walk along the ground in the direction you look
    w.x += Math.sin(w.yaw) * w.v * dt
    w.z -= Math.cos(w.yaw) * w.v * dt
    w.v *= Math.exp(-2.2 * dt)
    w.x = THREE.MathUtils.clamp(w.x, -48, 48)                         // the hills on either side
    const n = chunkOf(w.z), lz = w.z - n * CHUNK
    for (const [sx, sz, r] of SOLID) {                               // step round the tree and the cabins
      const dx = w.x - sx, dz = lz - sz, d = Math.hypot(dx, dz)
      if (d < r && d > 1e-3) { w.x = sx + (dx / d) * r; w.z = sz + (dz / d) * r + n * CHUNK }
    }
    const eye = heightAt(w.x, w.z) + 2.3 + Math.sin(w.z * 0.9) * 0.04 * Math.min(1, Math.abs(w.v) / 6)
    // you arrive from the sky over the first village; ?walk=… starts you on the ground
    const y = w.landed ? THREE.MathUtils.lerp(camera.position.y, eye, Math.min(1, dt * 6)) : START !== 34 ? eye : THREE.MathUtils.lerp(camera.position.y, eye, Math.min(1, dt * 2.2))
    if (Math.abs(y - eye) < 0.3) w.landed = true
    camera.position.set(w.x, y, w.z)
    const d = viewDir(w.yaw, w.pitch)
    camera.lookAt(camera.position.x + d.x, camera.position.y + d.y, camera.position.z + d.z)
    const label = document.getElementById('x-village')
    if (label) label.textContent = `Village ${Math.max(1, 1 - n)}`
  })
  return null
}

const CSS = `
#x-hud{position:fixed;inset:0;pointer-events:none;color:#fff;font:600 14px Manrope,system-ui,sans-serif;text-shadow:0 1px 8px rgba(0,0,20,.6)}
#x-village{position:absolute;top:22px;left:24px;letter-spacing:3px;text-transform:uppercase;font-size:12px;opacity:.8}
#x-hint{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);display:flex;gap:10px;flex-wrap:wrap;justify-content:center;transition:opacity 1.2s ease 1.5s}
#x-hint.gone{opacity:0}
#x-hint span{padding:9px 15px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);white-space:nowrap}
#x-hint b{font-weight:600;color:#ffd98a}
#x-reel{position:absolute;top:16px;right:20px;pointer-events:auto;color:#fff;text-decoration:none;font-size:12px;letter-spacing:1px;padding:8px 13px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3)}
#x-reel:hover{background:rgba(255,255,255,.24)}`

export function ExploreHUD() {
  return (
    <div id="x-hud">
      <style>{CSS}</style>
      <div id="x-village">Village 1</div>
      <a id="x-reel" href="?reel">▶ Watch the reel</a>
      <div id="x-hint">
        <span><b>Scroll</b> to walk</span>
        <span><b>Drag</b> to look around</span>
        <span><b>W A S D</b> / arrows</span>
      </div>
    </div>
  )
}
