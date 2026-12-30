# Reels

Short creative-coding reels: flowers, trees, portraits and messages drawn entirely with code. Each folder is a self-contained project with its own README that explains how it works and how to run it.

## Projects

| Project | What it is | Built with |
| --- | --- | --- |
| [alhamdulillah-night](alhamdulillah-night/) | "Ending this year with one word": 365 stars, one for each day, come down and write ٱلْحَمْدُ لِلَّٰهِ in gold | three.js, GLSL |
| [binary-rose-for-her](binary-rose-for-her/) | A rose typed in 0s and 1s blooms, lets go, and the same bits draw her portrait | three.js, GLSL |
| [christmas-tree-sentences](christmas-tree-sentences/) | A Christmas tree written with "Merry Christmas" in 26 languages | three.js |
| [christmas-village](christmas-village/) | An endless snowy village you can walk through, and a reel where Santa's sleigh flies past the moon and writes "Merry Christmas" | React Three Fiber, Vite |
| [code-sakura](code-sakura/) | A 3D cherry-blossom tree that grows out of code in 4 stages | three.js |
| [engagement-invitation](engagement-invitation/) | An engagement invitation for Muslim couples: a gold and a platinum ring slide onto a hand with mehndi and a hand with a watch, with WhatsApp replies | three.js, SVG, Canvas |
| [gypsophila-golden](gypsophila-golden/) | A bunch of baby's breath growing under a golden light | three.js |
| [her-garden](her-garden/) | A 20-second flight into a valley of flowers, from golden hour to night | React Three Fiber, Vite |
| [i-miss-you-universe](i-miss-you-universe/) | A tiny universe where every star is "I miss you" in 10 languages | three.js |
| [krishna-beats](krishna-beats/) | A beat-synced reel: AI images, with every effect computed in Python | Python, NumPy, OpenCV, Pillow |
| [love-heart-td](love-heart-td/) | Wireframe birds turn into a 3D heart of "I love you" in 117 languages | three.js, GLSL |
| [love-letter-portrait](love-letter-portrait/) | Any photo rewritten with "I love you" in 12 languages | Canvas |
| [love-words-flower](love-words-flower/) | A blooming flower made of ~23,000 "I love you" sentences | three.js, Vite |
| [name-photo-3d](name-photo-3d/) | A photo written with a name thousands of times, lifted into 3D | three.js, GLSL |
| [new-year-for-two](new-year-for-two/) | A New Year wish couples send each other: two lanterns meet at midnight and become a heart, by link or as a video | Canvas, Web Audio |
| [new-year-fireworks](new-year-fireworks/) | "2026" counts down, bursts into fireworks written with "Happy New Year" in 34 languages, and becomes "2027" | three.js, GLSL |
| [one-tree-four-seasons](one-tree-four-seasons/) | One tree that changes through all four seasons | three.js |
| [particle-rose-bouquet](particle-rose-bouquet/) | 36 roses blooming from ~460,000 particles | three.js, Vite |
| [sorry-portrait](sorry-portrait/) | Any photo rewritten with "sorry" in 12 languages | Canvas |
| [sorry-teddy](sorry-teddy/) | A "FOR YOU" letter that unravels and knits itself into a teddy | Python, pygame |

## Running a project

Open the project's folder and follow its README. Most projects run one of three ways:

- **Single HTML file:** run `npm start` in the folder (it serves the page at http://localhost:5173), or open it with VS Code's Live Server. Some projects also ship a standalone HTML file you can double-click.
- **Vite projects** (`christmas-village`, `her-garden`, `love-words-flower`, `particle-rose-bouquet`): run `npm start` to install dependencies and open the dev server.
- **Python projects** (`krishna-beats`, `sorry-teddy`): install the listed packages with `pip`, then run the script named in the README.

Requirements: Node.js 18+ for the web projects, Python 3.10+ for the Python ones, and a recent Chrome or Edge for WebGL.

## Rendering to video

Some projects include a `render.py` that records the reel to MP4. Rendered videos and preview frames are not committed (see [.gitignore](.gitignore)).
