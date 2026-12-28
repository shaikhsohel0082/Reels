"""Exports the reel to MP4 (1080x1920, 30 fps, silent). It serves the page itself, so nothing else has to run.

    pip install playwright imageio-ffmpeg
    python render.py            the scene with the code typing below
    python render.py reel       the scene full screen
    python render.py reel Sara  ...with a name under the wish

Uses your installed Chrome. Several browsers share the frames; set WORKERS=1 on a slow laptop.
"""
import functools, http.server, os, subprocess, sys, tempfile, threading
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

FPS, DUR, WORKERS = 30, 20, int(os.environ.get('WORKERS', '3'))
HERE = os.path.dirname(os.path.abspath(__file__))
MODE = sys.argv[1] if len(sys.argv) > 1 else 'code'
NAME = sys.argv[2] if len(sys.argv) > 2 else ''
if MODE not in ('code', 'reel'):
    sys.exit('usage: python render.py [code|reel] [name]')
OUT = os.path.join(HERE, f'new_year_fireworks_{MODE}.mp4')


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def shoot(worker, url, folder):
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome', args=['--ignore-gpu-blocklist', '--enable-gpu'])
        page = browser.new_page(viewport={'width': 720, 'height': 1280}, device_scale_factor=1.5)
        page.goto(url, timeout=120000)
        page.wait_for_function('window.reelReady === true', timeout=120000)
        for i in range(worker, FPS * DUR, WORKERS):
            page.evaluate(f'window.setTime({i / FPS})')
            page.screenshot(path=os.path.join(folder, f'f{i:04d}.jpg'), type='jpeg', quality=94)
            if i % 60 == 0:
                print(f'frame {i} of {FPS * DUR}', flush=True)
        browser.close()


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=HERE))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/?render&{MODE}&name={quote(NAME)}'
with tempfile.TemporaryDirectory() as folder:
    with ThreadPoolExecutor(WORKERS) as pool:
        list(pool.map(lambda w: shoot(w, url, folder), range(WORKERS)))
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(folder, 'f%04d.jpg'),
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-maxrate', '20M', '-bufsize', '40M', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], check=True)
print('DONE', OUT)
