"""Cut soundboard clips from downloaded stream audio.

Reads sound/picks.json (id, video, start, end, label, text, cat), cuts each clip
from sound/audio/<video>.*, levels it to the same loudness, and writes
site/sounds/<id>.mp3 plus data/sounds.json for the build.

Usage: python3 scripts/cut_sounds.py [--only id1,id2]
Needs ffmpeg. The raw audio in sound/ stays out of git.
"""
import glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
picks = json.load(open(os.path.join(ROOT, "sound", "picks.json")))
only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None
out_dir = os.path.join(ROOT, "site", "sounds")
os.makedirs(out_dir, exist_ok=True)


def cut(p):
    src = (glob.glob(os.path.join(ROOT, "sound", "audio", p["video"] + ".*")) or [None])[0]
    if not src:
        return p["id"], "no audio"
    dur = round(min(7.0, max(0.8, p["end"] - p["start"])), 2)
    dst = os.path.join(out_dir, p["id"] + ".mp3")
    fade_out = max(0.0, dur - 0.08)
    af = f"afade=t=in:d=0.03,afade=t=out:st={fade_out}:d=0.08,loudnorm=I=-14:TP=-1.5:LRA=11"
    cmd = ["ffmpeg", "-v", "error", "-y", "-ss", str(p["start"]), "-t", str(dur), "-i", src,
           "-af", af, "-ac", "1", "-ar", "44100", "-b:a", "96k", dst]
    r = subprocess.run(cmd, capture_output=True, text=True)
    return p["id"], ("ok" if r.returncode == 0 else r.stderr.strip()[:200])


todo = [p for p in picks if not only or p["id"] in only]
with ThreadPoolExecutor(max_workers=8) as ex:
    results = dict(ex.map(cut, todo))
bad = {k: v for k, v in results.items() if v != "ok"}
for k, v in bad.items():
    print("FAIL", k, v)

keep = [p for p in picks if os.path.exists(os.path.join(out_dir, p["id"] + ".mp3"))]
sounds = [{"id": p["id"], "label": p["label"], "text": p.get("text", ""), "cat": p.get("cat", "misc"),
           "video": p["video"], "t": int(p["start"]), "dur": round(min(7.0, p["end"] - p["start"]), 2)} for p in keep]
json.dump(sounds, open(os.path.join(ROOT, "data", "sounds.json"), "w"), indent=1, ensure_ascii=False)
print(f"cut {len(results) - len(bad)} of {len(todo)}; data/sounds.json has {len(sounds)}")
