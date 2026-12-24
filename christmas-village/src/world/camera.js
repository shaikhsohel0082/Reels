// The camera move, as a pure function of time.
import * as THREE from 'three'
import { sm } from '../timeline'
import { END_EYE, END_LOOK, sleighPos } from './terrain'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
// [time, eye, look-at]
const KEYS = [
  [0.0, V(78, 58, 112), V(0, 2, -12)],     // high above the valley at blue hour
  [3.4, V(30, 15, 62), V(0, 4, -12)],
  [6.2, V(6, 3.2, 34), V(-3, 3, -10)],     // down among the snowmen
  [8.4, V(-1, 2.4, 27), V(-20, 1.6, 10)],  // turn left: bells, the sleigh is coming
  [10.6, V(-2.5, 2.1, 25.5), V(4, 1.6, 8)],  // it rushes past
  [12.6, V(-0.5, 2.2, 27), V(-2, 5, -12)],
  [15.0, END_EYE.clone(), END_EYE.clone().addScaledVector(END_LOOK, 50)],
  [20.0, END_EYE.clone().add(V(0, 0.3, 1.2)), END_EYE.clone().addScaledVector(END_LOOK, 50)],
]
const EYE = new THREE.CatmullRomCurve3(KEYS.map((k) => k[1]), false, 'centripetal')
const LOOK = new THREE.CatmullRomCurve3(KEYS.map((k) => k[2]), false, 'centripetal')
const N = KEYS.length - 1
function u(t) {
  t = Math.min(Math.max(t, 0), KEYS[N][0])
  let i = 0
  while (i < N - 1 && t > KEYS[i + 1][0]) i++
  let f = (t - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0])
  if (i === 0) f = 1 - (1 - f) * (1 - f)            // the opening glides in and slows down
  return (i + f) / N
}

const _s = new THREE.Vector3()
export function camPose(t, eye, look) {
  EYE.getPoint(u(t), eye)
  LOOK.getPoint(u(t), look)
  // while Santa is around, the camera keeps him in frame
  const w = sm(7.4, 8.6, t) * (1 - sm(15.2, 17.2, t))
  if (w > 0) {
    sleighPos(t + 0.15, _s)
    _s.y += 1.4
    look.lerp(_s, w * (0.85 - 0.6 * sm(11.4, 13.2, t)))
  }
  eye.y += Math.sin(t * 0.9) * 0.03                  // a hand-held breath
  return eye
}
