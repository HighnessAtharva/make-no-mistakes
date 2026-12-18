"""Generate the site's art with GPT Image 2.5 through treg. Usage: python3 scripts/gen_images.py [--only slug]"""
import json, re, subprocess, sys, urllib.request, io, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

OUT = pathlib.Path(__file__).resolve().parent.parent / "site" / "img"
STYLE = ("Gritty direct-flash photograph on 35mm film, heavy grain, pure pitch-black background, a single hard red light source, "
         "everything else falls to true black, high contrast, no blue tint, no gradients, no text, no letters, no logos, no watermark, "
         "no recognizable human face. Scene: ")
SPECS = [
 ("hero-room", "1536x1024", "a lone gamer seen from behind in a high-back gaming chair, wearing a red gaming headset, facing a curved wall of forty glowing computer monitors stacked floor to ceiling, every monitor full of white terminal text and code, cables everywhere, 3am, the room otherwise pitch black"),
 ("sweatshop", "1536x1024", "an endless dark factory hall with hundreds of small identical white robots sitting at tiny desks typing on keyboards in perfect rows, a single red warning light above, extreme depth"),
 ("fired", "1024x1024", "a small sad white robot carrying a cardboard box of its belongings out of a dark office at night, a potted plant poking out of the box, red exit sign glow"),
 ("dictionary", "1536x1024", "a giant old open dictionary on a black desk, thin pages fanning, a red gaming headset resting on top of the pages, lit by one red desk lamp"),
 ("boardroom", "1536x1024", "a long black boardroom table, every seat occupied by a computer monitor on a chair showing a glowing chat window, an empty gaming chair with a red headset at the head of the table"),
 ("tokens", "1536x1024", "a shovel scooping a mountain of glowing red arcade tokens into the open furnace door of a black server rack, sparks"),
 ("gavel", "1536x1024", "a wooden judge's gavel resting next to a single raw potato on a black marble courtroom bench, dramatic flash, red light from the side"),
 ("potato", "1024x1024", "a single potato wearing a tiny red gaming headset with a boom microphone, displayed on a black museum pedestal under one red spotlight"),
 ("orchestra", "1536x1024", "a conductor's baton raised in a gloved hand above rows of tiny white robots playing violins and cellos in a pitch black concert hall"),
 ("mocap", "1024x1024", "a person in a full black motion-capture suit covered with glowing white marker dots mid-swing with a ping pong paddle, face hidden in shadow, dark studio"),
 ("virus", "1536x1024", "a snowboarder carving down a slope dissolving into glitching red pixels and broken polygons, pitch black sky"),
 ("escape", "1024x1024", "a robot hand pressing flat against the inside of a laptop screen from within, as if trapped, the laptop on a dark desk"),
 ("swarm", "1536x1024", "a swarm of thousands of tiny glowing white drones forming a dense cloud over a dark city, one red drone leading"),
]

def gen(slug, size, scene):
    body = json.dumps({"model": "gpt-image-2.5-flare-official", "size": size, "quality": "medium", "n": 1, "prompt": STYLE + scene})
    for _ in range(3):
        r = subprocess.run(["treg", "call", "reapi.image-gen.gpt-image-2-5", "--method", "POST", "--data", body, "--await", "--timeout", "900"], capture_output=True, text=True)
        m = re.search(r'https://[^"\s]+\.png', r.stdout)
        if m:
            img = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(m.group(0), headers={"User-Agent": "curl/8"})).read())).convert("RGB")
            w = 1600 if img.width >= img.height else 1000
            img = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
            img.save(OUT / f"{slug}.webp", "WEBP", quality=78)
            return slug, "ok"
    return slug, "FAIL " + (r.stdout[-200:] + r.stderr[-200:])

only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
todo = [s for s in SPECS if not only or s[0] == only]
with ThreadPoolExecutor(8) as ex:
    for slug, res in ex.map(lambda s: gen(*s), todo):
        print(slug, res, flush=True)
