"""Exports the reel to MP4 (1080x1920, 30 fps, with sound). It serves the page itself.

    pip install playwright imageio-ffmpeg numpy
    python render.py                 writes reel.mp4 (full screen) and code.mp4 (with the code typing below)
    python render.py reel            only one of them: reel or code
    python render.py reel 6 14 21    only saves pictures of these seconds, in stills/

Uses your installed Chrome. Several browsers share the frames; set WORKERS=1 on a slow laptop.
"""
import functools, http.server, os, subprocess, sys, tempfile, threading, wave
from concurrent.futures import ThreadPoolExecutor
import imageio_ffmpeg
import numpy as np
from playwright.sync_api import sync_playwright

FPS, DUR, WORKERS = 30, 23, int(os.environ.get('WORKERS', '4'))
HERE = os.path.dirname(os.path.abspath(__file__))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def shoot(worker, url, folder, stills=()):
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome', args=['--ignore-gpu-blocklist', '--enable-gpu'])
        page = browser.new_page(viewport={'width': 720, 'height': 1280}, device_scale_factor=1.5)
        page.on('pageerror', lambda e: print('page error:', e, flush=True))
        page.on('console', lambda m: print('console:', m.text[:1500], flush=True) if m.type == 'error' else None)
        page.goto(url, timeout=120000)
        page.wait_for_function('window.reelReady === true', timeout=60000)
        jobs = [(s, f's{s:05.2f}.jpg') for s in stills] or [(i / FPS, f'f{i:04d}.jpg') for i in range(worker, FPS * DUR, WORKERS)]
        for n, (t, name) in enumerate(jobs):
            page.evaluate(f'setTime({t})')
            page.screenshot(path=os.path.join(folder, name), type='jpeg', quality=95)
            if worker == 0 and n % 40 == 0:
                print(f'{n} of {len(jobs)}', flush=True)
        browser.close()


def sound(path):
    """An original track: soft chords, plucked notes, a rise into the bloom and a drop on the portrait."""
    sr, rng = 44100, np.random.default_rng(1)
    n = sr * DUR
    t = np.arange(n) / sr
    out = np.zeros((n, 2))
    hz = lambda note: 440 * 2 ** ((note - 69) / 12)

    def add(at, wavef, pan=0.0):
        i = int(at * sr)
        w = wavef[:max(0, n - i)]
        out[i:i + len(w), 0] += w * (1 - pan) ** .5
        out[i:i + len(w), 1] += w * (1 + pan) ** .5

    def pluck(note, length=1.8, gain=.1):
        s = np.arange(int(length * sr)) / sr
        return gain * np.minimum(s / .004, 1) * sum(np.sin(2 * np.pi * hz(note) * h * s) * np.exp(-s * (2.4 + 2.2 * h)) / h ** 1.3 for h in (1, 2, 3, 4))

    beat = 23 / 36                                              # 94 bpm: 9 bars of four fill the reel exactly
    chords = [(57, 60, 64, 71), (53, 57, 60, 64), (48, 55, 60, 64), (55, 59, 62, 69)]      # Am9 F C G
    for bar in range(9):
        chord, at = chords[bar % 4] if bar < 8 else chords[2], bar * 4 * beat
        s = np.arange(int(5 * beat * sr)) / sr
        env = np.minimum(s / .7, 1) * np.minimum((s[-1] - s) / 1.0, 1)
        level = .5 if bar < 3 else .9
        for j, note in enumerate(chord):
            tone = sum(np.sin(2 * np.pi * hz(note) * d * s + j) for d in (.997, 1.003)) + .3 * np.sin(4 * np.pi * hz(note) * s)
            add(at, .022 * level * env * tone, (-.5, .5, -.2, .2)[j])
        if bar >= 3:
            add(at, .11 * env * np.sin(2 * np.pi * hz(chord[0] - 24 if chord[0] > 52 else chord[0] - 12) * s))
        for k in range(8):                                      # plucked notes, busier as the flower grows
            if bar >= 2 or k % 2 == 0:
                add(at + k * beat / 2, pluck(chord[(0, 2, 1, 3, 2, 1, 3, 2)[k]] + 12, gain=.05 + .006 * min(bar, 6)), .5 * np.sin(bar * 8 + k))
    tick = np.arange(int(.03 * sr)) / sr
    for at in np.arange(.05, 7.1, .085):                        # quiet keyboard ticks while it is typed
        if rng.random() < .75:
            add(at + rng.random() * .03, .035 * rng.random() * rng.normal(size=len(tick)) * np.exp(-tick * 260), rng.uniform(-.4, .4))

    def rise(a, b, gain):
        s = np.arange(int((b - a) * sr)) / sr
        k = s / s[-1]
        noise = rng.normal(size=len(s))
        soft = np.convolve(noise, np.ones(24) / 24, 'same')
        add(a, gain * k ** 2.2 * np.minimum((1 - k) / .04, 1) * (soft * (1 - k) + .3 * noise * k))

    def drop(at, gain):
        s = np.arange(int(2.4 * sr)) / sr
        add(at, gain * np.exp(-s * 2.2) * np.sin(2 * np.pi * (44 * s + 34 * (1 - np.exp(-s * 9)) / 9)))
        for j, note in enumerate((72, 76, 79, 84, 88)):
            add(at + j * .07, pluck(note, 3, .05), (j - 2) * .3)

    rise(5.6, 7.66, .12)
    drop(7.66, .32)
    rise(13.7, 16.6, .16)
    drop(16.6, .42)
    wet = np.zeros_like(out)                                    # a small room
    for d, g in ((.083, .3), (.131, .25), (.197, .2), (.289, .15), (.411, .1)):
        i = int(d * sr)
        wet[i:] += g * out[:-i, ::-1]
    out = (out + wet) * np.minimum(1, np.minimum(t / .05, (DUR - t) / 1.2))[:, None]
    out = np.tanh(out / np.abs(out).max() * 1.3) * .85
    with wave.open(path, 'wb') as f:
        f.setnchannels(2), f.setsampwidth(2), f.setframerate(sr)
        f.writeframes((out * 32767).astype('<i2').tobytes())


def export(mode, base):
    url = base + '&code' if mode == 'code' else base
    with tempfile.TemporaryDirectory() as folder:
        with ThreadPoolExecutor(WORKERS) as pool:
            list(pool.map(lambda w: shoot(w, url, folder), range(WORKERS)))
        sound(os.path.join(folder, 'sound.wav'))
        out = os.path.join(HERE, f'{mode}.mp4')
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(folder, 'f%04d.jpg'), '-i', os.path.join(folder, 'sound.wav'),
                        '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-maxrate', '20M', '-bufsize', '40M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
    print('DONE', out, flush=True)


if __name__ == '__main__':
    modes = [a for a in sys.argv[1:] if a in ('reel', 'code')] or ['reel', 'code']
    seconds = [float(a) for a in sys.argv[1:] if a not in ('reel', 'code')]
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=HERE))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/?render'
    for mode in modes:
        if seconds:
            folder = os.path.join(HERE, 'stills', mode)
            os.makedirs(folder, exist_ok=True)
            shoot(0, base + '&code' if mode == 'code' else base, folder, seconds)
        else:
            export(mode, base)
