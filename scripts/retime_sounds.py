"""Snap each soundboard pick to its first and last spoken word.

For every pick in sound/picks.json, transcribe a window around it with word
timestamps (whisper-cli), find where the pick's own text starts and ends, and
rewrite start and end so the clip opens just before the first word and closes
just after the last one. Writes sound/picks.json in place and keeps a backup
at sound/picks.orig.json. Then run scripts/cut_sounds.py.

Usage: python3 scripts/retime_sounds.py
"""
import difflib, glob, json, os, re, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = os.path.expanduser("~/.cache/hyperframes/whisper/models/ggml-small.en.bin")
PAD_BEFORE, PAD_AFTER = 0.12, 0.30   # seconds of air around the words
LEAD, TAIL = 1.5, 2.5                # how far around the old cut to search

picks_path = os.path.join(ROOT, "sound", "picks.json")
backup = os.path.join(ROOT, "sound", "picks.orig.json")
if not os.path.exists(backup):
    shutil.copy(picks_path, backup)
picks = json.load(open(backup))
tmp = tempfile.mkdtemp()


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def words_of(text):
    return [w for w in (norm(x) for x in re.sub(r"\[[^\]]*\]", " ", text).split()) if w]


def close(a, b):
    return a == b or difflib.SequenceMatcher(None, a, b).ratio() >= 0.75


def transcribe(p, w0, dur):
    src = glob.glob(os.path.join(ROOT, "sound", "audio", p["video"] + ".*"))[0]
    wav = os.path.join(tmp, p["id"] + ".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(w0), "-t", str(dur), "-i", src,
                    "-ar", "16000", "-ac", "1", wav], check=True)
    out = os.path.join(tmp, p["id"])
    subprocess.run(["whisper-cli", "-m", MODEL, "-f", wav, "-ml", "1", "-sow", "-oj", "-of", out,
                    "-np", "-t", "2"], capture_output=True)
    data = json.load(open(out + ".json"))
    words = []
    for seg in data.get("transcription", []):
        w = norm(seg["text"])
        if w:
            words.append((w, w0 + seg["offsets"]["from"] / 1000, w0 + seg["offsets"]["to"] / 1000))
    return words


def retime(p):
    w0 = max(0.0, p["start"] - LEAD)
    heard = transcribe(p, w0, (p["end"] - p["start"]) + LEAD + TAIL)
    target = words_of(p.get("text", ""))
    if not heard or not target:
        return p, "no words"
    # first word: the earliest heard word matching any of the first 3 target words, near the old start
    first = None
    for i, (w, a, b) in enumerate(heard):
        if a >= p["start"] - 1.2 and any(close(w, t) for t in target[:3]):
            first = i
            break
    # last word: the latest heard word matching any of the last 3 target words, near the old end
    last = None
    for i in range(len(heard) - 1, -1, -1):
        w, a, b = heard[i]
        if (first is None or i >= first) and b <= p["end"] + 1.8 and any(close(w, t) for t in target[-3:]):
            last = i
            break
    if first is None or last is None:
        return p, "no match"
    start = max(0.0, heard[first][1] - PAD_BEFORE)
    end = heard[last][2] + PAD_AFTER
    if end - start < 0.8 or end - start > 8.0:
        return p, f"bad span {end - start:.1f}"
    q = dict(p, start=round(start, 2), end=round(end, 2))
    return q, f"{p['start']:.1f}-{p['end']:.1f} -> {q['start']:.1f}-{q['end']:.1f}"


with ThreadPoolExecutor(max_workers=6) as ex:
    results = list(ex.map(retime, picks))
for (q, note) in results:
    print(f"{q['id']:32s} {note}")
json.dump([q for q, _ in results], open(picks_path, "w"), indent=1, ensure_ascii=False)
print("retimed", sum(1 for _, n in results if "->" in n), "of", len(results))
