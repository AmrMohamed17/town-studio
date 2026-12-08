"""Assemble The Locked Door voice track from takes/: each beat cut from its take at the quietest point between words,
character lines inserted, a hold before and after each suspect's name, PAUSE seconds of silence before the reveal.
python assemble.py takes2 out.wav  -> also writes vo_beats.json (beat start/end in the output)."""
import json, re, sys, difflib, numpy as np, soundfile as sf, pathlib
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
H = pathlib.Path(__file__).parent; N = json.load(open(H / "narration.json")); T = pathlib.Path(sys.argv[1])
PAUSE, GAP, CHAR_GAP, NAME_HOLD, EDGE, TAIL = 2.5, .28, .12, .4, .14, 1.6   # TAIL: the picture holds after the last word (the story ends, it does not stop)
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4)
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
NUM = {"30": "thirty", "100": "hundred", "1": "one", "tv": "tv"}
def words(a, sr):
    a16 = resample_poly(a, 16000, sr).astype(np.float32); ws = []
    for c0 in np.arange(0, len(a16) / 16000, 16.0):
        o = max(0, c0 - 2); sg, _ = m.transcribe(a16[int(o*16000):int((o+20)*16000)], word_timestamps=True, beam_size=5, condition_on_previous_text=False)
        for x in sg:
            for w in x.words:
                mid = (w.start + w.end) / 2 + o
                if (c0 == 0 or mid >= c0) and mid < c0 + 16:
                    for p in re.split(r"[\s:]+", w.word.strip()):
                        if norm(p): ws.append((NUM.get(norm(p), norm(p)), w.start + o, w.end + o))
    return ws
def quiet(a, sr, t0, t1):
    i0, i1 = int(t0*sr), int(t1*sr); h = int(.01*sr)
    if i1 - i0 < 2*h: return (t0 + t1) / 2
    e = [np.sqrt(np.mean(a[i:i+h]**2)) for i in range(i0, i1 - h, h // 2)]
    return t0 + (int(np.argmin(e)) * (h // 2) + h / 2) / sr
seg = {}; report = []
for req in sorted({b["req"] for b in N["beats"]}):
    a, sr = sf.read(T / f"{req}.wav"); a = a.astype(np.float32); ws = words(a, sr)
    bs = [(i, b) for i, b in enumerate(N["beats"]) if b["req"] == req]
    exp = [(i, norm(w)) for i, b in bs for w in b["text"].replace("11:10", "1110").split() if norm(w)]
    hyp = [w[0] for w in ws]; sm = difflib.SequenceMatcher(None, [e[1] for e in exp], hyp, autojunk=False)
    first, last = {}, {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            i = exp[blk.a + k][0]; t = ws[blk.b + k]
            first.setdefault(i, t[1]); last[i] = t[2]
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op != "equal": report.append(f"{req}: {op} '{' '.join(e[1] for e in exp[i1:i2])}' -> '{' '.join(hyp[j1:j2])}'")
    ids = [i for i, _ in bs]
    for k, i in enumerate(ids):
        s = first[i] - .06 if k == 0 else quiet(a, sr, last[ids[k-1]], first[i])
        e = last[i] + .12 if k == len(ids) - 1 else quiet(a, sr, last[i], first[ids[k+1]])
        seg[i] = a[int(max(0, s)*sr):int(e*sr)].copy()
        x = seg[i]; h = int(.005*sr); env = np.array([np.sqrt(np.mean(x[j:j+h]**2)) for j in range(0, len(x) - h, h)])
        on = np.where(env > env.max() * 10**(-38/20))[0]  # trim silence at the edges to EDGE seconds (pauses are set below)
        if len(on): seg[i] = x[max(0, on[0]*h - int(EDGE*sr)):min(len(x), (on[-1]+1)*h + int(EDGE*sr))].copy()
        f = int(.012*sr); seg[i][:f] *= np.linspace(0, 1, f); seg[i][-f:] *= np.linspace(1, 0, f)
# match character loudness to the narrator (RMS of speech)
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > .02]**2)) if np.any(np.abs(x) > .02) else 1
nar = np.median([rms(seg[i]) for i, b in enumerate(N["beats"]) if b["sp"] == "N"])
out, beats, t = [], [], 0.0; sil = lambda d: np.zeros(int(d*sr), np.float32)
for i, b in enumerate(N["beats"]):
    x = seg[i]
    if b.get("max_gap"):   # shorten any silence inside this beat to max_gap seconds (the hook: "genius... or the killer")
        h = int(.01*sr); e = np.array([np.sqrt(np.mean(x[j:j+h]**2)) for j in range(0, len(x) - h, h)]); q = e < e.max() * 10**(-40/20)
        keep = np.ones(len(x), bool); j = 0; mg = int(b["max_gap"] * 100)
        while j < len(q):
            if q[j]:
                k_ = j
                while k_ < len(q) and q[k_]: k_ += 1
                if k_ < len(q) and j > 0 and k_ - j > mg: c0 = (j + (k_ - j - mg) // 2) * h; keep[c0:c0 + (k_ - j - mg) * h] = False
                j = k_
            else: j += 1
        x = x[keep]
    if b.get("tempo", 1) != 1:   # a light speed-up by context (setup and action fast; names, whispers and the confession natural)
        import subprocess, tempfile
        with tempfile.TemporaryDirectory() as d:
            sf.write(d + "/i.wav", x, sr); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", d + "/i.wav", "-af", f"atempo={b['tempo']}", d + "/o.wav"], check=True)
            x, _ = sf.read(d + "/o.wav"); x = x.astype(np.float32)
    if b["sp"] != "N": x = x * min(2.0, nar / rms(x)) * (.8 if "whisper" in b["style"] else 1)
    prev = N["beats"][i-1] if i else None
    pre = 0 if not i else GAP - 2*EDGE + .12
    pre += CHAR_GAP if (b["sp"] != "N" or (prev and prev["sp"] != "N")) else 0
    pre += NAME_HOLD if b["style"] == "name" or (prev and prev["style"] == "name") else 0
    pre = b.get("pre", pre)
    if prev and prev.get("pause_after"): pre = prev["pause_after"]   # the countdown before the answer
    out.append(sil(pre)); t += pre
    beats.append({"i": i, "sp": b["sp"], "text": b["text"], "t0": round(t, 3), "t1": round(t + len(x)/sr, 3)})
    out.append(x); t += len(x) / sr
y = np.concatenate(out + [sil(TAIL)]); sf.write(sys.argv[2], y, sr)
json.dump(beats, open(H / "vo_beats.json", "w"), indent=1)
print(sys.argv[2], round(len(y)/sr, 2), "s"); print("\n".join(report) or "all words present")
