"""F0 per act for a raw narration take: python tools/eval/f0_acts.py audio/narr2_X.wav X
Prints median F0, voiced share and creak share (<90 Hz) per act. Targets: F0 165-200 Hz, each act within 10% of act A, creak <= 5%."""
import sys, json, numpy as np, soundfile as sf, librosa
wav, tag = sys.argv[1:3]; N = json.load(open('narration2.json')); A = json.load(open(f'audio/align2_{tag}.json'))
x, sr = sf.read(wav); x = x.mean(1) if x.ndim > 1 else x
acts = {}
for (w, bi, _), t in zip(A['exp'], A['T']): acts.setdefault(N['beats'][bi]['sec'], [t[0], t[1]]); acts[N['beats'][bi]['sec']][1] = t[1]
res = []
for s, (a, b) in acts.items():
    seg = x[int(a * sr):int(b * sr)]; f0, vf, _ = librosa.pyin(seg, fmin=60, fmax=400, sr=sr, frame_length=1024)
    f = f0[vf & ~np.isnan(f0)]; res.append((s, np.median(f) if len(f) else 0, np.mean(vf), np.mean(f < 90) if len(f) else 0))
for s, m, v, c in res: print(f'{tag} {s}: F0 {m:.0f} Hz, voiced {v:.2f}, creak {c * 100:.0f}%')
