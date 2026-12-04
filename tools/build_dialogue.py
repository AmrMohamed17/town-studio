#!/usr/bin/env python3
"""Splice character lines (other voices) into the built narration (episode 4 on; the user: "multiple voices as in top stories").

usage: .venv/bin/python tools/build_dialogue.py <narration_full.json> <nmap.json> <out_dir> [takes_dir=audio]
  narration_full.json : all beats in story order, each with "speaker" (N = narrator) and the original "i"
  nmap.json           : for the narrator-only build, the original beat number of each renumbered narrator line
  reads audio/vo.wav + timeline.json (the narrator-only build from build_vo2.py + level_vo.py, beats renumbered 0..n-1)
  and audio/m4_<SPEAKER>.wav (one take per character, its lines in story order; BEA uses m4_BEA2.wav if present)
writes <out_dir>/vo.wav and <out_dir>/timeline.json with every beat in order, character beats carrying their own words.
Each character line is cut out of its take by Whisper word times, levelled to the narrator's 1-4 kHz level, and placed with
build.dialogue_gap before and after it (the narration's own pauses stay as built).
Pause edits (they change pauses only, never the words), in narration_full.json "build":
  "pauses": {"21": {"Crack.": [0.35, 0.3]}}  silence (s) added before/after a word of a narrator beat, in the take's own pause there
  "char_cap": {"20": 0.3}                      a character line: shorten its inner pauses to at most this (e.g. Bea's counting)
At the end every word is re-timed from the finished track with Whisper (medium.en), so captions and shots follow what is heard.
"""
import sys, json, re, os, difflib, numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfilt
from faster_whisper import WhisperModel

full, nmap_p, out = sys.argv[1:4]; TK = sys.argv[4] if len(sys.argv) > 4 else 'audio'; os.makedirs(out, exist_ok=True)
N = json.load(open(full)); nmap = json.load(open(nmap_p)); TL = json.load(open('timeline.json')); vo, sr = sf.read('audio/vo.wav')
vo = vo.mean(1) if vo.ndim > 1 else vo
G = N['build'].get('dialogue_gap', .22); norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
band = sosfilt(butter(4, [1000, 4000], 'band', fs=sr, output='sos'), vo)
def lvl(x, s=sr): y = sosfilt(butter(4, [1000, 4000], 'band', fs=s, output='sos'), x); return np.sqrt(np.mean(y ** 2) + 1e-12)
nbeats = {nmap[b['i']]: b for b in TL['beats']}                       # original i -> built narrator beat
ref = np.median([lvl(vo[max(0, int(b['start'] * sr)):int(b['end'] * sr)]) for b in TL['beats']])
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)
PAUSES = N['build'].get('pauses', {}); HOLDS = N['build'].get('holds_before', {}); MAXG = N['build'].get('max_gap', .5); MAXG_ACT = N['build'].get('max_act_gap', .7); CCAP = N['build'].get('char_cap', {})
def quiet_runs(x, thr_db=-40):
    hop = int(.005 * sr); n = len(x) // hop; env = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1) + 1e-12); q = env < np.abs(vo).max() * 10 ** (thr_db / 20)
    runs, j = [], 0
    while j < n:
        if q[j]:
            k = j
            while k < n and q[k]: k += 1
            runs.append((j * hop, k * hop)); j = k
        else: j += 1
    return runs
def cap_pauses(x, cap):
    # a character line: shorten its inner pauses, breaths and gasps included (quiet = 14 dB below the line's loud frames)
    out, cur = [], 0; hop = int(.005 * sr); fr = 20 * np.log10(np.sqrt(np.mean(x[:len(x) // hop * hop].reshape(-1, hop) ** 2, 1)) + 1e-9)
    thr = np.percentile(fr, 90) - 14 - 20 * np.log10(np.abs(vo).max() + 1e-9)
    for a0, a1 in quiet_runs(x, thr):
        if a0 > 0 and a1 < len(x) and (a1 - a0) / sr > cap:
            keep = int(cap * sr / 2); out.append(x[cur:a0 + keep]); cur = a1 - keep
    out.append(x[cur:]); return np.concatenate(out)
def add_pauses(seg, words, s0, spec):
    """insert silence before/after a word, in the quiet run nearest the word edge (seg starts at s0 on the narrator timeline)."""
    ins = []
    for w in words:
        if w[0] in spec:
            pre, post = spec[w[0]]
            for t, d in ((w[1] - s0, pre), (w[2] - s0, post)):
                if d <= 0: continue
                runs = quiet_runs(seg); c = min(runs, key=lambda r: abs((r[0] + r[1]) / 2 / sr - t)) if runs else None
                ins.append(((c[0] + c[1]) // 2 if c and abs((c[0] + c[1]) / 2 / sr - t) < .3 else int(t * sr), d))
    for at, d in sorted(ins, reverse=True): seg = np.concatenate([seg[:at], np.zeros(int(d * sr)), seg[at:]])
    return seg

clips = {}
for spk in sorted({b['speaker'] for b in N['beats'] if b['speaker'] != 'N'}):
    p = f'{TK}/m4_{spk}2.wav' if os.path.exists(f'{TK}/m4_{spk}2.wav') else f'{TK}/m4_{spk}.wav'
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
        x = a[max(0, int((t0 - .25) * sr)):int((t1 + .35) * sr)]; iv = librosa.effects.split(x.astype(np.float32), top_db=30)   # 30 dB: a breath before the line is not kept as speech
        x = x[iv[0][0]:iv[-1][1]] if len(iv) else x
        hop = int(.01 * sr); fr = 20 * np.log10(np.sqrt(np.mean(x[:len(x) // hop * hop].reshape(-1, hop) ** 2, 1)) + 1e-9)
        on = int(np.argmax(fr > np.percentile(fr, 90) - 12)); cut0 = max(0, (on - 3) * hop)   # skip a breath before the first word
        os.environ.get("DBG") and print(spk, b["i"], "t0", round(t0, 2), "cut0 s", round(cut0 / sr, 2), "on", on); x = x[cut0:]; iv = [[iv[0][0] + cut0, iv[-1][1]]] if len(iv) else [[cut0, 0]]
        x = x * (ref / lvl(x)); f = int(.01 * sr); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        shift = t0 - ((max(0, int((t0 - .25) * sr)) + (iv[0][0] if len(iv) else 0)) / sr)   # where t0 sits inside the cut clip
        tw = [w for w in b['text'].split() if norm(w)]; words, last = [], 0.0
        for n, k in enumerate(allk):
            if k in mt: s0, s1 = W[mt[k]][1] - t0 + shift, W[mt[k]][2] - t0 + shift
            else: s0, s1 = last, last + .2
            words.append([tw[n], max(0, s0), max(0, s1)]); last = s1
        clips[b['i']] = (x, words)

# each narrator line = the speech islands of the narrator track that fall inside it (the timeline's edges drift with the alignment,
# and a cut there carried leading silence and breaths, e.g. 1.7 s before "Seven forty"); boundaries = midway between lines
iv = librosa.effects.split(vo.astype(np.float32), top_db=38, frame_length=1024, hop_length=240); isl = []
for a0, a1 in iv:
    if isl and a0 - isl[-1][1] < .12 * sr: isl[-1][1] = a1
    else: isl.append([a0, a1])
_pk = lambda a0, a1: 20 * np.log10(np.sqrt(np.max(np.convolve(vo[a0:a1] ** 2, np.ones(480) / 480, 'valid'))) + 1e-9) if a1 - a0 > 480 else -99
_P = [_pk(a0, a1) for a0, a1 in isl]; _ref = np.median(_P)
isl = [(a0 / sr, a1 / sr) for (a0, a1), pk in zip(isl, _P) if a1 - a0 > .05 * sr and pk > _ref - 18]   # breaths (quiet islands) are not speech edges
TB = TL['beats']; SPAN = {}
for k, nb_ in enumerate(TB):
    lo = (TB[k - 1]['end'] + nb_['start']) / 2 if k else -1; hi = (nb_['end'] + TB[k + 1]['start']) / 2 if k + 1 < len(TB) else 1e9
    inside = [x for x in isl if lo <= (x[0] + x[1]) / 2 < hi]
    SPAN[nmap[nb_['i']]] = (max(0, inside[0][0] - .03), inside[-1][1] + .06) if inside else (max(0, nb_['start']), nb_['end'])
import subprocess, tempfile
def lu(x):
    p_ = tempfile.mktemp(suffix='.wav'); sf.write(p_, x, sr)
    o_ = subprocess.run(['ffmpeg', '-nostats', '-i', p_, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; os.remove(p_)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o_)[-1])
NLU = float(np.median([lu(vo[int(SPAN[k][0] * sr):int(SPAN[k][1] * sr)]) for k in SPAN]))
parts, beats, t = [], [], 0.0; prev = None
for b in N['beats']:
    if b['speaker'] == 'N':
        nb = nbeats[b['i']]; s0, e0 = SPAN[b['i']]
        if prev is not None and prev['speaker'] == 'N':
            gap = s0 - SPAN[prev['i']][1]                               # the narration's own pause between these two lines,
            gap = min(gap, MAXG_ACT if prev['sec'] != b['sec'] else MAXG)  # capped like episode 3 (90th pct .62 s inside an act)
        if str(b['i']) in HOLDS and prev is not None: gap = HOLDS[str(b['i'])]   # a deliberate silence before this line
        elif prev is not None: gap = N['build'].get('act_gap', .55) if prev['sec'] != b['sec'] else G   # after a character line
        else: gap = 0
        parts.append(np.zeros(int(max(0, gap) * sr))); t += max(0, gap)
        seg = vo[int(s0 * sr):int(e0 * sr)]
        if str(b['i']) in PAUSES: seg = add_pauses(seg, nb['words'], s0, PAUSES[str(b['i'])])
        parts.append(seg)
        beats.append({**{k: b[k] for k in ('i', 'sec', 'speaker', 'text')}, 'start': t, 'end': t + len(seg) / sr, 'words': [[w[0], t + w[1] - s0, t + w[2] - s0] for w in nb['words']]})
        t += len(seg) / sr
    else:
        x, words = clips[b['i']]
        if str(b['i']) in CCAP: x = cap_pauses(x, CCAP[str(b['i'])])
        if NLU is not None:                                          # loudness: within 2 LU of the narrator (the 1-4 kHz match alone left soft child lines 6 dB hot)
            d = lu(x) - NLU
            if abs(d) > 2: x = x * 10 ** (-(d - np.sign(d) * 2) / 20)
        gap = G if prev is None or prev['sec'] == b['sec'] else N['build'].get('act_gap', .55)
        parts.append(np.zeros(int(gap * sr))); t += gap
        beats.append({**{k: b[k] for k in ('i', 'sec', 'speaker', 'text')}, 'start': t, 'end': t + len(x) / sr, 'words': [[w, t + s0, t + s1] for w, s0, s1 in words]})
        parts.append(x); t += len(x) / sr
    prev = b
parts.append(np.zeros(int(.6 * sr))); t += .6
o = np.concatenate(parts); o = o / max(1e-6, np.abs(o).max()) * .9
sf.write(f'{out}/vo.wav', o.astype(np.float32), sr, subtype='FLOAT')
# re-time every word from the finished track (the take alignments drift; captions and cuts must follow what is heard)
mm = WhisperModel('medium.en', device='cpu', compute_type='int8', cpu_threads=4)
NUM = {'740': ['seven', 'forty']}
segs, _ = mm.transcribe(librosa.resample(o.astype(np.float32), orig_sr=sr, target_sr=16000), word_timestamps=True, condition_on_previous_text=False)
H = [(x, w.start, w.end) for sg in segs for w in sg.words for x in (NUM.get(norm(w.word)) or [norm(w.word)]) if x]
E = [(norm(w[0]), bi, wi) for bi, b in enumerate(beats) for wi, w in enumerate(b['words'])]
sm = difflib.SequenceMatcher(a=[e[0] for e in E], b=[h[0] for h in H], autojunk=False); hit = 0
for blk in sm.get_matching_blocks():   # a heard time is used only inside the line's placed span (the recogniser drifts on short words)
    for k in range(blk.size):
        _, bi, wi = E[blk.a + k]; h = H[blk.b + k]; b = beats[bi]
        if b['start'] - .15 <= h[1] and h[2] <= b['end'] + .15:
            b['words'][wi][1:] = [round(max(b['start'], h[1]), 3), round(min(b['end'], h[2]), 3)]; hit += 1
for b in beats:   # line edges stay where the clip was placed (exact); words in order, inside the line
    W_ = b['words']
    for k, w in enumerate(W_):
        w[1] = min(max(w[1], b['start'], W_[k - 1][2] if k else 0), b['end'] - .05); w[2] = min(max(w[2], w[1] + .05), b['end'])
print('re-timed', hit, 'of', len(E), 'words from the finished track')
json.dump({'fps': 30, 'duration': round(t, 3), 'beats': beats}, open(f'{out}/timeline.json', 'w'), indent=0)
print('built', round(t, 2), 's,', len(beats), 'beats,', len(clips), 'character lines')
