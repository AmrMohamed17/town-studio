#!/usr/bin/env python3
"""Compose one narrator take from the best act of several takes, cutting only in silence (episode 4 on).

Why: tools/splice_act.py trusts the forced alignment; when the alignment slipped (episode 4, The Mirror), a splice kept a false
start ("Until one mor- Until one morning") and dropped a whole sentence from act B. Here every source is transcribed again, the
act's first and last script words are found by text matching, and the cut points move out to the nearest silence.

usage:
  .venv/bin/python tools/compose_take.py measure <take.wav> [ACTS]           pitch and pace of each act in a take (vs. the target table below)
  .venv/bin/python tools/compose_take.py build <out.wav> A=<take.wav> B=<take.wav> ...   one take from the given act sources, then a check
reads narration2.json (narrator beats only: speaker N). Act gaps are .25 s of silence; build_vo2.py sets the final pauses anyway.
"""
import sys, json, re, difflib, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel

N = json.load(open('narration2.json')); NB = [b for b in N['beats'] if b.get('speaker', 'N') == 'N']
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
NUM = {'740': ['seven', 'forty'], '740.': ['seven', 'forty']}
REF = {'A': (145.4, 4.79), 'B': (142.4, 5.08), 'C': (127.6, 5.25), 'D': (128.4, 5.94), 'E': (151.8, 5.78)}   # episode 3: pitch, words per speech-second
_m = None
def words(a, sr):
    global _m
    _m = _m or WhisperModel('medium.en', device='cpu', compute_type='int8', cpu_threads=4)
    segs, _ = _m.transcribe(librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=16000), word_timestamps=True, condition_on_previous_text=False)
    W = []
    for s in segs:
        for w in s.words:
            n = norm(w.word)
            for x in (NUM.get(n) or [n]):
                if x: W.append((x, w.start, w.end))
    return W

def load(p):
    a, sr = sf.read(p); return (a.mean(1) if a.ndim > 1 else a), sr

def act_span(W, act):
    """first/last word times of the act in this take, by matching the script words to the heard words."""
    exp = [(norm(x), b['sec']) for b in NB for x in b['text'].split() if norm(x)]
    sm = difflib.SequenceMatcher(a=[e[0] for e in exp], b=[w[0] for w in W], autojunk=False); mt = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): mt[blk.a + k] = blk.b + k
    ks = [k for k, e in enumerate(exp) if e[1] == act and k in mt]
    if not ks: return None
    n_exp = sum(1 for e in exp if e[1] == act)
    j0, j1 = mt[ks[0]], mt[ks[-1]]
    # a false start right before the act: the act's first words heard twice -> start at the second copy
    first = [e[0] for e in exp if e[1] == act][:2]
    for j in range(j0 + 1, min(j0 + 8, j1)):
        if [w[0] for w in W[j:j + 2]] == first: j0 = j
    return W[j0][1], W[j1][2], len(ks) / n_exp, j1 - j0 + 1

def silence_edge(a, sr, t, direction):
    """move t outwards to the middle of the nearest pause (>=60 ms below -40 dB of the take peak)."""
    hop = int(.005 * sr); n = len(a) // hop; env = np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, 1) + 1e-12)
    q = env < env.max() * 10 ** (-40 / 20); i = int(t / .005)
    step = -1 if direction < 0 else 1; run = 0
    while 0 < i < n - 1:
        run = run + 1 if q[i] else 0
        if run >= 12: return (i - step * 6) * .005   # middle of a 60 ms quiet run
        i += step
    return max(0, min(t, len(a) / sr))

def measure(p, acts):
    a, sr = load(p); W = words(a, sr); y = librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=16000)
    f0, vf, _ = librosa.pyin(y, fmin=70, fmax=400, sr=16000, frame_length=1024, hop_length=320); t = np.arange(len(f0)) * .02
    for act in acts:
        sp = act_span(W, act)
        if not sp: print(f'  {act}: not in this take'); continue
        t0, t1, cov, nw = sp; ws = [w for w in W if t0 <= w[1] and w[2] <= t1 + .01]
        m = (t >= t0) & (t < t1) & vf & ~np.isnan(f0); pitch = float(np.median(f0[m])); rate = len(ws) / sum(w[2] - w[1] for w in ws)
        rp, rr = REF[act]
        print(f'  {p} act {act}: words found {cov:.0%}, pitch {pitch:.0f} Hz ({100 * (pitch / rp - 1):+.0f}%), {rate:.2f} w/speech-s ({100 * (rate / rr - 1):+.0f}%)')

def build(out, spec):
    parts, sr0 = [], None
    for act in sorted(spec):
        a, sr = load(spec[act]); sr0 = sr0 or sr; assert sr == sr0, 'all takes must share a sample rate'
        sp = act_span(words(a, sr), act)
        if not sp or sp[2] < .94: raise SystemExit(f'act {act}: {spec[act]} is missing words ({0 if not sp else sp[2]:.0%} found)')
        s, e = silence_edge(a, sr, sp[0] - .02, -1), silence_edge(a, sr, sp[1] + .02, +1)
        seg = a[int(s * sr):int(e * sr)].copy(); f = int(.008 * sr); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        parts += [seg, np.zeros(int(.25 * sr))]; print(f'  act {act}: {spec[act]} {s:.2f}-{e:.2f} s')
    o = np.concatenate(parts); sf.write(out, o, sr0, subtype='PCM_16'); print('wrote', out, round(len(o) / sr0, 2), 's')
    # check: every script word heard once, in order, no doubled phrases
    W = words(o, sr0); heard = [w[0] for w in W]; exp = [norm(x) for b in NB for x in b['text'].split() if norm(x)]
    sm = difflib.SequenceMatcher(a=exp, b=heard, autojunk=False)
    bad = [(op, ' '.join(exp[i1:i2]), ' '.join(heard[j1:j2])) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != 'equal']
    print('check: script words', len(exp), 'heard', len(heard), '| differences:', bad or 'none')

if __name__ == '__main__':
    if sys.argv[1] == 'measure': measure(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'ABCDE')
    else: build(sys.argv[2], dict(x.split('=', 1) for x in sys.argv[3:]))
