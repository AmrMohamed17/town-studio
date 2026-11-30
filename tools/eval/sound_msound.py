# Usage: python msound.py <name> <wav> <words.json|timeline.json> <loudnorm.json> <out.json>
import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, stft
import librosa
name, wav, wj, lnj, outp = sys.argv[1:6]
x, sr = sf.read(wav); x = x.astype(np.float64)
L, R = x[:, 0], x[:, 1]; M = (L + R) / 2; S = (L - R) / 2
D = len(M) / sr
W = json.load(open(wj))
if isinstance(W, dict):
    W = [w for b in W['beats'] for w in b.get('words', [])]
W = [w for w in W if w[0].strip()]
ln = json.load(open(lnj))
db = lambda p: 10 * np.log10(p + 1e-12)
def bp(z, a, b):
    if a is None: return sosfilt(butter(4, b / (sr / 2), 'low', output='sos'), z)
    if b is None: return sosfilt(butter(4, a / (sr / 2), 'high', output='sos'), z)
    return sosfilt(butter(4, [a / (sr / 2), b / (sr / 2)], 'band', output='sos'), z)
# masks at 10 ms
hop = sr // 100; n = len(M) // hop
def frames(z): return np.mean(z[:n * hop].reshape(n, hop) ** 2, 1)
sp = np.zeros(n, bool)
for w, s, e in W:
    sp[max(0, int((s - .03) * 100)):min(n, int((e + .03) * 100))] = True
# fill tiny holes (<0.2 s) in speech
i = 0
while i < n:
    if not sp[i]:
        j = i
        while j < n and not sp[j]: j += 1
        if j - i < 20 and i > 0 and j < n: sp[i:j] = True
        i = j
    else: i += 1
gap = np.zeros(n, bool); gaps = []
i = 0
while i < n:
    if not sp[i]:
        j = i
        while j < n and not sp[j]: j += 1
        if j - i >= 35:  # >=0.35 s
            gap[i + 8:j - 8] = True; gaps.append((i / 100, j / 100))
        i = j
    else: i += 1
# exclude very start/end beyond speech span from 'gaps' stats? keep but separate
t0, t1 = W[0][1], W[-1][2]
inner = np.zeros(n, bool); inner[int(t0 * 100):int(t1 * 100)] = True
gapi = gap & inner
fm, fs = frames(M), frames(S)
pres = frames(bp(M, 1000, 4000)); low = frames(bp(M, None, 150))
res = dict(name=name, dur=round(D, 1), I=float(ln['input_i']), TP=float(ln['input_tp']), LRA=float(ln['input_lra']))
res['PLR'] = round(res['TP'] - res['I'], 1)
ms = lambda f, m: db(np.mean(f[m])) if m.any() else float('nan')
res['speech_dB'] = round(ms(fm, sp), 1); res['gap_dB'] = round(ms(fm, gapi), 1)
res['gap_minus_speech_dB'] = round(res['gap_dB'] - res['speech_dB'], 1)
# voice-to-bed estimate (assumes bed level in gaps equals bed under speech)
pv = np.mean(fm[sp]) - np.mean(fm[gapi]) if gapi.any() else np.nan
res['VBR_est_dB'] = round(db(max(pv, 1e-12)) - db(np.mean(fm[gapi])), 1) if gapi.any() else None
# presence band (1-4k) speech vs gap: voice clarity margin
res['pres_speech_minus_gap_dB'] = round(ms(pres, sp) - ms(pres, gapi), 1)
res['low150_speech_minus_gap_dB'] = round(ms(low, sp) - ms(low, gapi), 1)
# side channel (music/sfx stereo content; voice is centre) in speech vs gaps -> ducking proxy
res['side_rel_mid_dB'] = round(db(np.mean(fs)) - db(np.mean(fm)), 1)
res['side_speech_minus_gap_dB'] = round(ms(fs, sp) - ms(fs, gapi), 1)
res['LR_corr'] = round(float(np.corrcoef(L, R)[0, 1]), 3)
# spectrum balance (mid), share of energy per band in dB relative to total
bands = [(None, 60), (60, 250), (250, 1000), (1000, 4000), (4000, 8000), (8000, None)]
tot = np.mean(M ** 2)
res['bands_dB'] = {f'{a or 0}-{b or "up"}': round(db(np.mean(bp(M, a, b) ** 2)) - db(tot), 1) for a, b in bands}
f_, t_, Z = stft(M[::2] if sr > 40000 else M, fs=sr // 2 if sr > 40000 else sr, nperseg=2048)
P = np.abs(Z) ** 2; ps = P.mean(1)
res['centroid_Hz'] = int(np.sum(f_ * ps) / np.sum(ps))
# short-term loudness proxy (3 s RMS of mid, dB) dynamics and silences
st = db(np.convolve(fm, np.ones(300) / 300, 'same'))
res['st_p10_p95'] = [round(float(np.percentile(st[inner], 10)), 1), round(float(np.percentile(st[inner], 95)), 1)]
rms100 = db(np.convolve(fm, np.ones(10) / 10, 'same'))
peak = 20 * np.log10(np.abs(M).max() + 1e-9); rmsall = db(np.mean(M ** 2))
res['crest_dB'] = round(peak - rmsall, 1)
# near-silences: >=0.3 s where 100 ms level is 30 dB below median speech level
thr = res['speech_dB'] - 30
q = rms100 < thr; sil = []
i = 0
while i < n:
    if q[i]:
        j = i
        while j < n and q[j]: j += 1
        if j - i >= 30: sil.append((round(i / 100, 2), round((j - i) / 100, 2)))
        i = j
    else: i += 1
res['silences_ge0.3s_30dB_below_speech'] = sil
# bed dropouts: gaps (>=0.5 s inside speech span) where gap level < speech-25 dB
res['quiet_gaps'] = [(round(a, 1), round(b - a, 2), round(db(np.mean(fm[int(a * 100) + 8:int(b * 100) - 8])) - res['speech_dB'], 1)) for a, b in gaps if b - a >= .5 and a > t0 and b < t1 and db(np.mean(fm[int(a * 100) + 8:int(b * 100) - 8])) - res['speech_dB'] < -22]
# speech
nw = len(W); res['words'] = nw; res['wps'] = round(nw / (t1 - t0), 2); res['speech_start'] = round(t0, 2)
res['speech_share'] = round(sp[inner].mean(), 2); res['n_gaps_ge0.35'] = sum(1 for a, b in gaps if a > t0 and b < t1)
# word-level presence-band level std (voice energy variation)
wl = np.array([db(np.mean(pres[int(s * 100):max(int(s * 100) + 1, int(e * 100))])) for _, s, e in W])
res['word_level_std_dB'] = round(float(np.std(wl)), 1)
# pitch via pyin on mid at 16k during speech
y = librosa.resample(M, orig_sr=sr, target_sr=16000)
f0, vf, vp = librosa.pyin(y, fmin=65, fmax=450, sr=16000, frame_length=1024, hop_length=160)
m = sp[:len(f0)] if len(sp) >= len(f0) else np.pad(sp, (0, len(f0) - len(sp)))
f0s = f0[m & vf[:len(m)]]
f0s = f0s[np.isfinite(f0s)]
if len(f0s) > 50:
    med = np.median(f0s); st_ = 12 * np.log2(f0s / med)
    res['F0_med_Hz'] = int(med); res['F0_p10_p90_Hz'] = [int(np.percentile(f0s, 10)), int(np.percentile(f0s, 90))]
    res['F0_range_st_p10_p90'] = round(float(np.percentile(st_, 90) - np.percentile(st_, 10)), 1)
    res['F0_std_st'] = round(float(np.std(st_)), 2)
    # per-quarter median F0 (energy/pitch arc)
    tf = np.arange(len(f0)) * 0.01
    qq = []
    for k in range(4):
        a = t0 + k * (t1 - t0) / 4; b = a + (t1 - t0) / 4
        mm = m & vf & (tf >= a) & (tf < b) & np.isfinite(f0)
        qq.append(int(np.median(f0[mm])) if mm.sum() > 20 else None)
    res['F0_by_quarter'] = qq
# presence level by quarter (voice energy arc) relative to whole
qa = []
for k in range(4):
    a = t0 + k * (t1 - t0) / 4; b = a + (t1 - t0) / 4; mm = sp.copy(); tt = np.arange(n) / 100; mm &= (tt >= a) & (tt < b)
    qa.append(round(ms(pres, mm) - ms(pres, sp), 1))
res['pres_by_quarter_dB'] = qa
# low-frequency hits (booms/impacts): onset strength on <150 Hz band, peaks > 12 dB jump
lowdb = db(np.convolve(low, np.ones(3) / 3, 'same'))
base = np.array([np.median(lowdb[max(0, i - 100):i + 1]) for i in range(0, n)])
hits = []; i = 0
while i < n:
    if lowdb[i] - base[i] > 14 and lowdb[i] > res['speech_dB'] - 30:
        hits.append(round(i / 100, 2)); i += 40
    else: i += 1
res['low_hits'] = hits; res['low_hits_per_min'] = round(len(hits) / D * 60, 1)
# broadband transients in gaps and overall (spectral flux peaks above 8 kHz-less ~ use 4-16k band jumps)
hi = frames(bp(M, 5000, None)); hidb = db(hi)
hb = np.array([np.median(hidb[max(0, i - 100):i + 1]) for i in range(0, n)])
ht = []; i = 0
while i < n:
    if hidb[i] - hb[i] > 15 and not sp[i]:
        ht.append(round(i / 100, 2)); i += 30
    else: i += 1
res['hi_transients_in_gaps'] = ht
# tempo estimate (low confidence)
try:
    tempo = librosa.beat.tempo(y=y, sr=16000, aggregate=np.median)[0]; res['tempo_est'] = round(float(tempo))
except Exception as e: res['tempo_est'] = None
json.dump(res, open(outp, 'w'), indent=1)
print(json.dumps({k: v for k, v in res.items() if k not in ('low_hits', 'hi_transients_in_gaps', 'silences_ge0.3s_30dB_below_speech', 'quiet_gaps')}))
