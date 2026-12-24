import { CODE, SCENE_H, sm } from '../timeline'
import { updateEditor } from './CodeEditor'
import '@fontsource/cormorant-garamond/500-italic.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/manrope/600.css'

/** the titles over the reel (DOM, on top of the canvas) */
export function ReelOverlay() {
  const sh = '0 2px 22px rgba(0,10,40,.55), 0 1px 3px rgba(0,0,0,.35)'
  return (
    <div style={{ position: 'fixed', left: 0, right: 0, top: 0, height: CODE ? SCENE_H : '100%', overflow: 'hidden', pointerEvents: 'none', color: '#fff', textAlign: 'center' }}>
      <div id="r-shade" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 520, background: 'linear-gradient(rgba(5,10,40,.5), rgba(5,10,40,.2) 55%, transparent)', opacity: 0 }} />
      <div id="r-title" style={{ position: 'absolute', top: 150, left: 40, right: 40, textShadow: sh, opacity: 0 }}>
        <div style={{ font: '600 15px Manrope', letterSpacing: 6, opacity: 0.9, marginBottom: 14 }}>POV</div>
        <div style={{ font: '600 48px/1.04 "Cormorant Garamond"' }}>she wanted a white Christmas…</div>
        <div style={{ font: 'italic 500 31px/1.15 "Cormorant Garamond"', marginTop: 12 }}>so I coded her<br />a whole village</div>
      </div>
      <div id="r-date" style={{ position: 'absolute', top: 60, left: 0, right: 0, font: '600 15px Manrope', letterSpacing: 5, opacity: 0, textShadow: '0 1px 8px rgba(0,0,0,.5)' }}>24 · 12 · 11:59 PM</div>
      <div style={{ position: 'absolute', bottom: CODE ? 22 : 300, left: 0, right: 0, font: '600 17px Manrope', letterSpacing: 1.5, color: 'rgba(255,255,255,.62)', textShadow: '0 1px 6px rgba(0,0,0,.4)' }}>@CodeMeetsAura</div>
    </div>
  )
}

export function updateOverlay(t) {
  updateEditor(t)
  const $ = (id) => document.getElementById(id)
  if (!$('r-title')) return
  $('r-title').style.opacity = $('r-shade').style.opacity = sm(0.05, 0.45, t) * (1 - sm(5.0, 5.8, t))
  $('r-date').style.opacity = sm(6.0, 7.0, t) * 0.85 * (1 - sm(14.5, 15.5, t))
  $('r-date').textContent = t < 13.3 ? '24 · 12 · 11:59 PM' : '25 · 12 · 12:00 AM  ✦'
}
