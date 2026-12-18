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
MAX_DUR = 8.5   # longest line kept
TAIL = 0.55     # room for the echo to ring out and fade
os.makedirs(out_dir, exist_ok=True)


def cut(p):
    src = (glob.glob(os.path.join(ROOT, "sound", "audio", p["video"] + ".*")) or [None])[0]
    if not src:
        return p["id"], "no audio"
    dur = round(min(MAX_DUR, max(0.8, p["end"] - p["start"])), 2)
    dst = os.path.join(out_dir, p["id"] + ".mp3")
    total = dur + TAIL
    fade_st = max(0.0, dur - 0.15)
    voice = ("highpass=f=85,afftdn=nf=-28,"
             "equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=450:t=q:w=1.4:g=-2,"
             "equalizer=f=3200:t=q:w=1.2:g=3.5,treble=g=2.5:f=9000,"
             "acompressor=threshold=-22dB:ratio=3.5:attack=6:release=140:makeup=5,"
             f"apad=pad_dur={TAIL}")
    graph = (f"[0:a]{voice},asplit=3[dry][r1][r2];"
             "[r1]aecho=0.8:0.55:29|47|73:0.30|0.21|0.14,lowpass=f=5500[wl];"
             "[r2]aecho=0.8:0.55:37|59|89:0.30|0.21|0.14,lowpass=f=5500[wr];"
             "[wl][wr]amerge=inputs=2[wet];[dry]pan=stereo|c0=c0|c1=c0[ds];"
             "[ds][wet]amix=inputs=2:weights=1 0.32:normalize=0,"
             f"afade=t=in:d=0.025,afade=t=out:st={fade_st}:d={round(total - fade_st, 2)}:curve=qsin,"
             "loudnorm=I=-14:TP=-1.2:LRA=9,alimiter=limit=0.92:level=false[out]")
    cmd = ["ffmpeg", "-v", "error", "-y", "-ss", str(p["start"]), "-t", str(dur), "-i", src,
           "-filter_complex", graph, "-map", "[out]", "-ac", "2", "-ar", "44100", "-b:a", "128k", dst]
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
           "video": p["video"], "t": int(p["start"]), "dur": round(min(MAX_DUR, p["end"] - p["start"]) + TAIL, 2)} for p in keep]
json.dump(sounds, open(os.path.join(ROOT, "data", "sounds.json"), "w"), indent=1, ensure_ascii=False)
print(f"cut {len(results) - len(bad)} of {len(todo)}; data/sounds.json has {len(sounds)}")
