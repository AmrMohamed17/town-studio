#!/usr/bin/env python3
"""Does a new episode match the approved one? (the user, 2026-12-03: "each video exactly the same in animation and sound")
usage: .venv/bin/python tools/match_episode.py <ref ep, e.g. ep03> <new ep, e.g. ep04> [ref_video.mp4 new_video.mp4]

Measures voice, mix and picture of both episodes from their built files and prints each number side by side with a
PASS/FAIL against a tolerance. Every row must PASS before a preview goes to the user (RECIPE section 0b).
  voice:   episodes/<ep>/audio/vo.wav + episodes/<ep>/timeline.json  (pace, pitch = tone, pauses, per-act pitch)
  mix:     public/<ep>_mix.wav                                       (loudness, band balance, effects level under the voice)
  picture: the two preview videos (cuts per minute, motion, brightness, saturation, contrast)
"""
import sys, json, re, subprocess, numpy as np, soundfile as sf, librosa

def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower())
    if len(w) <= 3: return 1 if w else 0
    w = re.sub(r'(?:[^laeiouy]es|ed|[^laeiouy]e)$', '', w); w = re.sub(r'^y', '', w)
    return max(1, len(re.findall(r'[aeiouy]{1,2}', w)))

def voice(ep):
    T = json.load(open(f'episodes/{ep}/timeline.json')); a, sr = sf.read(f'episodes/{ep}/audio/vo.wav'); a = a.mean(1) if a.ndim > 1 else a
    a16 = librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=16000); sr = 16000
    words = [w for b in T['beats'] for w in b['words']]; nsyl = sum(syl(w[0]) for w in words)
    iv = librosa.effects.split(a16, top_db=32); speech = sum(e - s for s, e in iv) / sr
    gaps = np.array([(iv[i + 1][0] - iv[i][1]) / sr for i in range(len(iv) - 1)]); gaps = gaps[gaps > .15]
    f0, vf, _ = librosa.pyin(a16, fmin=70, fmax=400, sr=sr, frame_length=1024, hop_length=320)
    f0v = f0[vf & ~np.isnan(f0)]; times = np.arange(len(f0)) * 320 / sr
    acts = {}; NB = [b for b in T['beats'] if b.get('speaker', 'N') == 'N']   # per-act pitch and pace: the narrator only (character lines are other voices)
    for b in NB:
        m = (times >= b['start']) & (times < b['end']) & vf & ~np.isnan(f0); acts.setdefault(b['sec'], []).extend(f0[m].tolist())
    act_dev = max(abs(np.median(v) / np.median(f0v) - 1) for v in acts.values() if len(v) > 20)
    pace = {}
    for b in NB: p_ = pace.setdefault(b['sec'], [0, 0]); p_[0] += len(b['words']); p_[1] += b['end'] - b['start']
    per_act = {k: (float(np.median(v)), pace[k][0] / pace[k][1]) for k, v in acts.items() if len(v) > 20}
    return {'words per second': len(words) / T['duration'], 'syllables per speech-second': nsyl / speech,
            'pitch median (Hz)': float(np.median(f0v)), 'pitch range IQR (Hz)': float(np.percentile(f0v, 75) - np.percentile(f0v, 25)),
            'pause median (s)': float(np.median(gaps)), 'pause 90th pct (s)': float(np.percentile(gaps, 90)),
            'largest act pitch offset (%)': 100 * act_dev, '_acts': per_act}

def mix(ep):
    path = f'public/{ep}_mix.wav'; x, sr = sf.read(path); M = x.mean(1) if x.ndim > 1 else x
    out = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', out)[-1])
    from scipy.signal import butter, sosfilt
    db = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-12); tot = db(M); res = {'loudness (LUFS)': lufs}
    for lo, hi in [(60, 250), (250, 1000), (1000, 4000), (4000, 8000)]:
        res[f'band {lo}-{hi} Hz (dB rel.)'] = db(sosfilt(butter(4, [lo, hi], 'band', fs=sr, output='sos'), M)) - tot
    v, vsr = sf.read(f'episodes/{ep}/audio/vo.wav'); v = v.mean(1) if v.ndim > 1 else v
    if vsr != sr: v = librosa.resample(v.astype(np.float32), orig_sr=vsr, target_sr=sr)
    n = min(len(v), len(M)); hop = sr // 20; k = n // hop
    ve = np.sqrt(np.mean(v[:k * hop].reshape(k, hop) ** 2, 1)); me = np.sqrt(np.mean(M[:k * hop].reshape(k, hop) ** 2, 1))
    quiet = ve < ve.max() * .02; loud = ve > np.percentile(ve, 60)
    res['effects between lines (dB rel. voice)'] = 20 * np.log10((np.median(me[quiet]) + 1e-9) / (np.median(me[loud]) + 1e-9))
    return res

def picture(path):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout)
    sc = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-vf', "select='gt(scene,0.3)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
    cuts = len(re.findall(r'pts_time', sc))
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', 'fps=10,scale=90:160', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90, 3).astype(np.float32) / 255
    L = F @ np.array([.2126, .7152, .0722], np.float32); d = np.abs(np.diff(L, axis=0)).mean((1, 2))
    d = d[d < np.percentile(d, 95)]   # ignore the cuts themselves: motion inside shots only
    mx, mn = F.max(3), F.min(3); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return {'cuts per minute': cuts / dur * 60, 'motion inside shots (x1000)': 1000 * float(d.mean()),
            'brightness': float(L.mean()), 'saturation': float(sat.mean()), 'contrast (luma std)': float(L.std((1, 2)).mean())}

TOL = {  # relative tolerance unless the key is in ABS
    'words per second': .06, 'syllables per speech-second': .08, 'pitch median (Hz)': .07, 'pitch range IQR (Hz)': .25,
    'pause median (s)': .1, 'pause 90th pct (s)': .2, 'largest act pitch offset (%)': 5,
    'loudness (LUFS)': .6, 'effects between lines (dB rel. voice)': 3,
    'cuts per minute': .25, 'motion inside shots (x1000)': .15, 'brightness': .12, 'saturation': .15, 'contrast (luma std)': .15}
ABS = {'pause median (s)', 'pause 90th pct (s)', 'largest act pitch offset (%)', 'loudness (LUFS)', 'effects between lines (dB rel. voice)'}

def compare(name, r, n, fails):
    print(f'\n{name}'); print(f'  {"":38s}{"ref":>10s}{"new":>10s}  result')
    for k in [k for k in r if not k.startswith('_')]:
        tol = TOL.get(k, 2.0 if 'band' in k else .1); ok = abs(n[k] - r[k]) <= tol if (k in ABS or 'band' in k) else abs(n[k] / r[k] - 1) <= tol
        if not ok: fails.append(k)
        print(f'  {k:38s}{r[k]:10.3f}{n[k]:10.3f}  {"PASS" if ok else "FAIL"}')

if __name__ == '__main__':
    ref, new = sys.argv[1:3]; fails = []
    vr, vn = voice(ref), voice(new); compare('VOICE', vr, vn, fails)
    print('  per act (same act letter; episode 4 has no act B): pitch within 8%, pace within 7%')
    for a in sorted(set(vr['_acts']) & set(vn['_acts'])):
        (pr, sr_), (pn, sn) = vr['_acts'][a], vn['_acts'][a]; ok = abs(pn / pr - 1) <= .08 and abs(sn / sr_ - 1) <= .07
        if not ok: fails.append(f'act {a}')
        print(f'    act {a}: pitch {pr:6.1f} -> {pn:6.1f} Hz, pace {sr_:.2f} -> {sn:.2f} w/s  {"PASS" if ok else "FAIL"}')
    compare('MIX', mix(ref), mix(new), fails)
    if len(sys.argv) > 4: compare('PICTURE', picture(sys.argv[3]), picture(sys.argv[4]), fails)
    print('\n' + ('ALL MATCH' if not fails else f'{len(fails)} MISMATCH(ES): ' + ', '.join(fails)))
    sys.exit(1 if fails else 0)
