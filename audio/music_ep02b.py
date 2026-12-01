# Episode 2 (90 s) light background music, synthesized here (public domain by construction), shaped to the story:
#   acts A-B playful pizzicato (C major, 104 BPM) -> act C tense, quieter minor ostinato -> act D hush and a soft pad
#   (silence on the twist word "stayed") -> act E warm major, a soft bell on the last word.
# usage: python audio/music_ep02b.py  (reads timeline.json) -> audio/music_ep02b.wav ; then python audio/mix_voice_music.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000; TL = json.load(open('timeline.json')); D = TL['duration']; N = int((D + .5) * SR); BE = TL['beats']; rs = np.random.RandomState(3)
first = {s: min(b['start'] for b in BE if b['sec'] == s) for s in 'ABCDE'}
wt = lambda b, w: BE[b]['words'][w][1]
twist = next(w[1] for b in BE if b['sec'] == 'D' for w in b['words'] if w[0].lower().startswith('stayed'))
lp = lambda x, f: sosfilt(butter(2, f / (SR / 2), 'low', output='sos'), x)
hp = lambda x, f: sosfilt(butter(2, f / (SR / 2), 'high', output='sos'), x)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def pluck(m, dur=.9, bright=.5):  # Karplus-Strong plucked string
    f = hz(m); n = int(dur * SR); p = max(2, int(SR / f)); buf = (rs.rand(p) * 2 - 1) * .5; out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = (buf[i % p] + buf[(i + 1) % p]) * .5 * (.996 - .004 * (1 - bright))
    return lp(out, 1500 + 3500 * bright) * np.minimum(1, np.arange(n) / (SR * .002))
def bell(m, dur=2.5):
    t = np.arange(int(dur * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .3) + .2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .12)) * np.exp(-t / .9) * .4
def pad(ms, dur):
    t = np.arange(int(dur * SR)) / SR; x = sum(np.sin(2 * np.pi * hz(m) * (1 + d) * t + rs.rand() * 6) for m in ms for d in (-.003, 0, .003))
    a = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2); return lp(x, 1200) * a / (len(ms) * 3)
cache = {}
def P(m, dur=.9, b=.5):
    k = (m, dur, b)
    if k not in cache: cache[k] = pluck(m, dur, b)
    return cache[k]
out = np.zeros((N, 2))
def place(x, t, g=1., pan=0.):
    i = int(t * SR)
    if i < 0 or i >= N: return
    x = x[:N - i] * g; out[i:i + len(x), 0] += x * (1 - max(0, pan) * .4); out[i:i + len(x), 1] += x * (1 + min(0, pan) * .4)

beat = 60 / 104; eighth = beat / 2
# A-B: playful bouncing melody over a plucked bass (I - vi - IV - V in C)
prog = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67])]
mel = [72, None, 76, 79, 77, None, 76, 74, 72, None, 74, 76, 74, None, 71, None]
t, i = 0.0, 0
while t < first['C'] - .1:
    bar, pos = divmod(i, 8); root, ch = prog[bar % 4]
    if pos in (0, 4): place(P(root - 12, 1.2, .35), t, .55)
    if pos in (2, 6): place(P(ch[(pos // 2) % 3], .6, .45), t, .22, -.3)
    n = mel[i % 16]
    if n is not None and t > .3: place(P(n, .7, .65), t, .2 + .05 * (i % 2), .25)
    t += eighth; i += 1
# C: tense, quieter A-minor ostinato, a clock-like low pulse
ost = [57, 60, 64, 60, 57, 60, 63, 60]
t, i = first['C'], 0
while t < first['D'] - .05:
    place(P(ost[i % 8], .45, .4), t, .14, -.2 + .4 * (i % 2))
    if i % 4 == 0: place(P(45 - 12, 1.0, .3), t, .4)
    t += eighth; i += 1
# D: hush, then a soft pad after the twist word (silence on "stayed")
place(pad([57, 60, 64], first['E'] - twist - .7 + .8), twist + .7, .5)
# E: warm major again, gentle, building, ending on a bell with the last word
t, i = first['E'], 0
last = BE[-1]['words'][-1][1]
while t < last - .2:
    bar, pos = divmod(i, 8); root, ch = prog[bar % 4]
    if pos in (0, 4): place(P(root - 12, 1.4, .3), t, .5)
    if pos % 2 == 1: place(P(ch[pos % 3] + 12, .6, .5), t, .12 + .08 * min(1, (t - first['E']) / 10), .3)
    t += eighth; i += 1
place(bell(84, 3), last, .5); place(bell(79, 3), last + .05, .3)
# soft room on everything
ir_t = np.arange(int(1.6 * SR)) / SR; IR = rs.randn(len(ir_t)) * np.exp(-ir_t / .45) * .02
for c in range(2): out[:, c] = out[:, c] * .8 + np.convolve(out[:, c], IR)[:N] * .5
out = hp(out.T, 80).T; out /= np.abs(out).max() / .7
sf.write('audio/music_ep02b.wav', out.astype(np.float32), SR, subtype='FLOAT'); print('music', round(N / SR, 1), 's, twist hush at', round(twist, 2))
