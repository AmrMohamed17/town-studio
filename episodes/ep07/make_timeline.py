"""Timeline for ep07 from the assembled voice (episodes/ep07/vo.wav + vo_beats.json): Whisper on each beat's own clip,
script words matched in order; a word Whisper missed gets the time between its neighbours. -> src/episodes/ep07/timeline.json"""
import json, re, difflib, numpy as np, soundfile as sf, pathlib
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
H = pathlib.Path(__file__).parent; R = H.parents[1]
a, sr = sf.read(H / "vo.wav"); a16 = resample_poly(a.astype(np.float32), 16000, sr).astype(np.float32)
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4)
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower()); NUM = {"30": "thirty", "100": "hundred", "1": "one", "tv": "tv"}
hop = int(.01*sr); env = np.array([np.sqrt(np.mean(a[i:i+hop]**2)) for i in range(0, len(a) - hop, hop)]); loud = env > env.max() * 10**(-40/20)
def snap(s, e):  # Whisper stretches a word over the pause before or after it: keep only its own speech (caption onset = voice onset)
    i0, i1 = int(s*100), max(int(s*100) + 1, int(e*100)); L = loud[i0:i1]
    if not L.any(): return s, e
    on = np.where(L)[0]; runs = np.split(on, np.where(np.diff(on) > 20)[0] + 1)   # speech runs split by 0.2 s of silence
    big = [r_ for r_ in runs if len(r_) >= 8]; r = big[-1] if big else max(runs, key=len)   # the word's own speech: its last run of 80 ms or more
    return round((i0 + r[0]) / 100, 3), round(min(e, (i0 + on[-1]) / 100 + .06), 3)
SEC = {"N": "N"}; out = []
for b in json.load(open(H / "vo_beats.json")):
    t0, t1 = b["t0"], b["t1"]; clip = a16[int(t0*16000):int(t1*16000)]
    sg, _ = m.transcribe(clip, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    hw = [(NUM.get(norm(p), norm(p)), w.start + t0, w.end + t0) for x in sg for w in x.words for p in re.split(r"[\s:]+", w.word.strip()) if norm(p)]
    sw = b["text"].split(); key = [norm(w.replace("11:10", "1110")) for w in sw]
    hk = [h[0] for h in hw]; hk = ["1110" if k == "eleven" and i + 1 < len(hk) and hk[i+1] == "ten" else k for i, k in enumerate(hk)]
    T = [None] * len(sw); sm = difflib.SequenceMatcher(None, key, hk, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): T[blk.a + k] = [hw[blk.b + k][1], hw[blk.b + k][2]]
    if "1110" in key:  # "eleven ten" spans two Whisper words
        i = key.index("1110"); j = [k for k, h in enumerate(hw) if h[0] == "eleven"]
        if j and j[0] + 1 < len(hw): T[i] = [hw[j[0]][1], hw[j[0]+1][2]]
    known = [i for i, x in enumerate(T) if x]
    for i in range(len(T)):
        if T[i]: continue
        p = max([k for k in known if k < i], default=None); n = min([k for k in known if k > i], default=None)
        s = T[p][1] if p is not None else t0 + .05; e = T[n][0] if n is not None else t1 - .05
        gap = [k for k in range(len(T)) if (p is None or k > p) and (n is None or k < n)]; f = gap.index(i)
        T[i] = [s + (e - s) * f / len(gap), s + (e - s) * (f + 1) / len(gap)]
    W = [[w, *(snap(x[0], x[1]) if i in known else (round(x[0], 3), round(x[1], 3)))] for i, (w, x) in enumerate(zip(sw, T))]
    out.append({"i": b["i"], "sec": b["sp"], **({"speaker": b["sp"]} if b["sp"] != "N" else {}), "text": b["text"], "start": W[0][1], "end": W[-1][2], "words": W,
                "missing": [sw[i] for i in range(len(sw)) if i not in known]})
dur = round(len(a) / sr, 2)
json.dump({"fps": 30, "duration": dur, "beats": out}, open(R / "src/episodes/ep07/timeline.json", "w"), indent=1)
for b in out: print("%6.2f %6.2f %-8s %s %s" % (b["start"], b["end"], b["sec"], b["text"][:50], b["missing"] or ""))
print("duration", dur)
