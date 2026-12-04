#!/usr/bin/env python3
"""Splice character lines (other voices) into the built narration (episode 4 on; the user: "multiple voices as in top stories").

usage: .venv/bin/python tools/build_dialogue.py <narration_full.json> <nmap.json> <out_dir>
  narration_full.json : all beats in story order, each with "speaker" (N = narrator) and the original "i"
  nmap.json           : for the narrator-only build, the original beat number of each renumbered narrator line
  reads audio/vo.wav + timeline.json (the narrator-only build from build_vo2.py + level_vo.py, beats renumbered 0..n-1)
  and audio/m4_<SPEAKER>.wav (one take per character, its lines in story order; BEA uses m4_BEA2.wav if present)
writes <out_dir>/vo.wav and <out_dir>/timeline.json with every beat in order, character beats carrying their own words.
Each character line is cut out of its take by Whisper word times, levelled to the narrator's 1-4 kHz level, and placed with
build.dialogue_gap before and after it (the narration's own pauses stay as built).
"""
import sys, json, re, os, difflib, numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfilt
from faster_whisper import WhisperModel

full, nmap_p, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
N = json.load(open(full)); nmap = json.load(open(nmap_p)); TL = json.load(open('timeline.json')); vo, sr = sf.read('audio/vo.wav')
vo = vo.mean(1) if vo.ndim > 1 else vo
G = N['build'].get('dialogue_gap', .22); norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
band = sosfilt(butter(4, [1000, 4000], 'band', fs=sr, output='sos'), vo)
def lvl(x, s=sr): y = sosfilt(butter(4, [1000, 4000], 'band', fs=s, output='sos'), x); return np.sqrt(np.mean(y ** 2) + 1e-12)
nbeats = {nmap[b['i']]: b for b in TL['beats']}                       # original i -> built narrator beat
ref = np.median([lvl(vo[max(0, int(b['start'] * sr)):int(b['end'] * sr)]) for b in TL['beats']])
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)

clips = {}
for spk in sorted({b['speaker'] for b in N['beats'] if b['speaker'] != 'N'}):
    p = f'audio/m4_{spk}2.wav' if os.path.exists(f'audio/m4_{spk}2.wav') else f'audio/m4_{spk}.wav'
    a, s2 = sf.read(p); a = a.mean(1) if a.ndim > 1 else a
    if s2 != sr: a = librosa.resample(a.astype(np.float32), orig_sr=s2, target_sr=sr)
    segs, _ = m.transcribe(librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=16000), word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
    W = [(norm(w.word), w.start, w.end) for sg in segs for w in sg.words if norm(w.word)]
    lines = [b for b in N['beats'] if b['speaker'] == spk]; exp = [(norm(w), b['i']) for b in lines for w in b['text'].split() if norm(w)]
    sm = difflib.SequenceMatcher(a=[e[0] for e in exp], b=[w[0] for w in W], autojunk=False); mt = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): mt[blk.a + k] = blk.b + k
    for b in lines:
        allk = [k for k, e in enumerate(exp) if e[1] == b['i']]; ks = [k for k in allk if k in mt]
        if not ks: raise SystemExit(f'{spk}: line not found in take: {b["text"]}')
        t0, t1 = W[mt[ks[0]]][1], W[mt[ks[-1]]][2]
        # widen to the real speech edges (Whisper word edges are rough): nearest silence before t0 and after t1
        x = a[max(0, int((t0 - .25) * sr)):int((t1 + .35) * sr)]; iv = librosa.effects.split(x.astype(np.float32), top_db=38)
        x = x[iv[0][0]:iv[-1][1]] if len(iv) else x
        x = x * (ref / lvl(x)); f = int(.01 * sr); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        shift = t0 - ((max(0, int((t0 - .25) * sr)) + (iv[0][0] if len(iv) else 0)) / sr)   # where t0 sits inside the cut clip
        tw = [w for w in b['text'].split() if norm(w)]; words, last = [], 0.0
        for n, k in enumerate(allk):
            if k in mt: s0, s1 = W[mt[k]][1] - t0 + shift, W[mt[k]][2] - t0 + shift
            else: s0, s1 = last, last + .2
            words.append([tw[n], max(0, s0), max(0, s1)]); last = s1
        clips[b['i']] = (x, words)

parts, beats, t = [], [], 0.0; prev = None
for b in N['beats']:
    if b['speaker'] == 'N':
        nb = nbeats[b['i']]; s0 = max(0, nb['start']); e0 = nb['end']
        if prev is not None and prev['speaker'] == 'N':
            gap = s0 - nbeats[prev['i']]['end']                         # the narration's own pause between these two lines
        elif prev is not None: gap = N['build'].get('act_gap', .55) if prev['sec'] != b['sec'] else G   # after a character line
        else: gap = 0
        parts.append(np.zeros(int(max(0, gap) * sr))); t += max(0, gap)
        seg = vo[int(s0 * sr):int(e0 * sr)]; parts.append(seg)
        beats.append({**{k: b[k] for k in ('i', 'sec', 'speaker', 'text')}, 'start': t, 'end': t + len(seg) / sr, 'words': [[w[0], t + w[1] - s0, t + w[2] - s0] for w in nb['words']]})
        t += len(seg) / sr
    else:
        x, words = clips[b['i']]; gap = G if prev is None or prev['sec'] == b['sec'] else N['build'].get('act_gap', .55)
        parts.append(np.zeros(int(gap * sr))); t += gap
        beats.append({**{k: b[k] for k in ('i', 'sec', 'speaker', 'text')}, 'start': t, 'end': t + len(x) / sr, 'words': [[w, t + s0, t + s1] for w, s0, s1 in words]})
        parts.append(x); t += len(x) / sr
    prev = b
parts.append(np.zeros(int(.6 * sr))); t += .6
o = np.concatenate(parts); o = o / max(1e-6, np.abs(o).max()) * .9
sf.write(f'{out}/vo.wav', o.astype(np.float32), sr, subtype='FLOAT')
json.dump({'fps': 30, 'duration': round(t, 3), 'beats': beats}, open(f'{out}/timeline.json', 'w'), indent=0)
print('built', round(t, 2), 's,', len(beats), 'beats,', len(clips), 'character lines')
