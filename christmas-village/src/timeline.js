// The 20 s reel timeline. Everything on screen is a pure function of reel.t, so every frame
// can be rendered on its own (render.py steps through them one by one).
import * as THREE from 'three'

const Q = new URLSearchParams(window.location.search)
export const CODE = Q.has('code')                 // scene on top, code typing underneath
export const RENDER = Q.has('render')             // render.py drives the clock
export const FIXED_T = Q.has('t') ? parseFloat(Q.get('t')) : null   // ?t=12 freezes the reel at 12 s
/** no ?reel / ?code / ?t: walk through an endless village with the mouse */
export const EXPLORE = !(Q.has('reel') || CODE || RENDER || FIXED_T !== null)
export const CHUNK = 100                          // explore: the village repeats every 100 m along z
export const WALK_X = 4                           // explore: the open lane you start walking along
export const QUALITY = Q.get('q') || 'high'      // high | medium | low
export const FX = Q.get('fx') !== '0'
export const SCENE_H = 860
export const DUR = 20

export const reel = { t: 0 }
export const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }

/** 0 = blue hour, 1 = deep night */
export const nightAt = (t) => sm(0.3, 9.5, t)
/** the lights of the big tree switch on in a wave from the bottom up */
export const LIGHTS_ON = 11.2
export const lightsAt = (t) => sm(LIGHTS_ON, LIGHTS_ON + 2.2, t)
/** "Merry Christmas" is written by the sleigh's sparkle trail */
export const WRITE_T0 = 15.8, WRITE_T1 = 18.0

// shared uniforms (read by many shaders)
export const U = {
  uT: { value: 0 },
  uNight: { value: 0 },
  uLights: { value: 0 },
  uFog: { value: new THREE.Color() },
}

// sky and fog colours, linear RGB
const DUSK_HOR = new THREE.Color().setRGB(0.42, 0.3, 0.46), NIGHT_HOR = new THREE.Color().setRGB(0.035, 0.05, 0.11)
export const DUSK_TOP = new THREE.Color().setRGB(0.05, 0.09, 0.3), NIGHT_TOP = new THREE.Color().setRGB(0.004, 0.008, 0.032)
export function horizonAt(night, out = new THREE.Color()) { return out.copy(DUSK_HOR).lerp(NIGHT_HOR, night) }

/** sets the shared uniforms for a moment of the reel */
export function applyTime(t) {
  reel.t = t
  U.uT.value = t
  U.uNight.value = nightAt(t)
  U.uLights.value = lightsAt(t)
  horizonAt(U.uNight.value, U.uFog.value)
}
