"""Exports the code reel to code.mp4 (1080x1920, 30 fps, with sound). It serves the page itself.

    pip install playwright imageio-ffmpeg
    python render.py            writes code.mp4
    python render.py 6 14 21    only saves pictures of these seconds, in stills/

Uses your installed Chrome. Several browsers share the frames; set WORKERS=1 on a slow laptop.
"""
import base64, functools, http.server, os, subprocess, sys, tempfile, threading
from concurrent.futures import ThreadPoolExecutor
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

FPS, WORKERS = 30, int(os.environ.get('WORKERS', '4'))
HERE = os.path.dirname(os.path.abspath(__file__))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def shoot(worker, url, folder, stills=()):
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome', args=['--ignore-gpu-blocklist', '--enable-gpu'])
        page = browser.new_page(viewport={'width': 720, 'height': 1280}, device_scale_factor=1.5)
        page.on('pageerror', lambda e: print('page error:', e))
        page.goto(url, timeout=60000)
        page.wait_for_function('window.reelReady === true', timeout=60000)
        jobs = [(s, f's{s:g}.jpg') for s in stills] or [(i / FPS, f'f{i:04d}.jpg') for i in range(worker, int(page.evaluate('DUR') * FPS), WORKERS)]
        if worker == 0 and not stills:
            with open(os.path.join(folder, 'sound.wav'), 'wb') as f:
                f.write(base64.b64decode(page.evaluate('sound()')))
        for n, (t, name) in enumerate(jobs):
            page.evaluate(f'setTime({t})')
            page.screenshot(path=os.path.join(folder, name), type='jpeg', quality=94)
            if worker == 0 and n % 50 == 0:
                print(f'{n} of {len(jobs)}', flush=True)
        browser.close()


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=HERE))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/code.html?render'
if len(sys.argv) > 1:
    os.makedirs(os.path.join(HERE, 'stills'), exist_ok=True)
    shoot(0, url, os.path.join(HERE, 'stills'), [float(s) for s in sys.argv[1:]])
    sys.exit()
with tempfile.TemporaryDirectory() as folder:
    with ThreadPoolExecutor(WORKERS) as pool:
        list(pool.map(lambda w: shoot(w, url, folder), range(WORKERS)))
    out = os.path.join(HERE, 'code.mp4')
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(folder, 'f%04d.jpg'), '-i', os.path.join(folder, 'sound.wav'),
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-maxrate', '20M', '-bufsize', '40M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
print('DONE', out)
