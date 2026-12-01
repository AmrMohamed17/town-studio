# Episode 2 "Sorry Shrinks" sound design: voice + foley + ambience, NO music (user decision 2026-11-30).
# usage: python audio/mix_ep02.py   (reads timeline.json, episodes/ep02/shots.json, audio/vo.wav) -> audio/mix_raw.wav
# then: audio/norm.sh audio/mix_raw.wav public/ep02_mix.wav
# Cues are keyed to beat/word indices, so they follow any re-recorded narration. Beds follow the shot list (set per shot).
import json, glob, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000; TL = json.load(open('timeline.json')); D = TL['duration']; N = int(D * SR); BE = TL['beats']
SH = json.load(open('episodes/ep02/shots.json')); rs = np.random.RandomState(11)
wt = lambda b, w=0, end=False: BE[b]['words'][w if w >= 0 else len(BE[b]['words']) + w][2 if end else 1]
lp = lambda x, f: sosfilt(butter(2, f / (SR / 2), 'low', output='sos'), x)
hp = lambda x, f: sosfilt(butter(2, f / (SR / 2), 'high', output='sos'), x)
bp = lambda x, a, b: sosfilt(butter(2, [a / (SR / 2), b / (SR / 2)], 'band', output='sos'), x)
def load(path):
    x, sr = sf.read(path); x = x.mean(1) if x.ndim > 1 else x
    return resample_poly(x, SR, sr).astype(np.float64) if sr != SR else x.astype(np.float64)
smp = lambda pat: [load(f) for f in sorted(glob.glob('audio/sfx/' + pat))]
FS_CON, FS_WOOD, KN_H, KN_M, CLOTH, CREAK, PLATE, DOOR = smp('footstep_concrete_*.ogg'), smp('footstep_wood_*.ogg'), smp('impactWood_heavy_*.ogg'), smp('impactWood_medium_*.ogg'), smp('cloth*.ogg'), smp('creak*.ogg'), smp('impactPlate_light_*.ogg'), smp('doorClose_*.ogg')
BIRDS, KIDS, DOG, HEART = load('audio/sfx/oga_birds-isaiah658.wav'), load('audio/sfx/playground.wav'), load('audio/sfx/oga_dog_barking_mono.wav'), load('audio/sfx/oga_heartbeat_slow_0.wav')
pick = lambda L: L[rs.randint(len(L))]
env = lambda n, a=.005, r=.2: np.minimum(1, np.arange(n) / SR / a) * np.exp(-np.maximum(0, np.arange(n) / SR - a) / r)

# ---------- synthesized foley ----------
def shrink(f0=1400, f1=380, dur=.24):  # the signature "bwoop" of a sorry shrinking someone
    n = int(dur * SR); t = np.arange(n) / SR; fr = f0 * (f1 / f0) ** (t / dur) * (1 + .04 * np.sin(2 * np.pi * 28 * t))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(fr) / SR)
    return x * env(n, .004, dur * .55) * .5
def poof(dur=.5):
    n = int(dur * SR); x = bp(rs.randn(n), 1500, 5000) * env(n, .02, .08) * .3; c = shrink(2400, 900, .18); x[:len(c)] += c; return x
def whoosh(dur=.45, a=300, b=3500): n = int(dur * SR); t = np.arange(n) / SR; x = bp(rs.randn(n), a, b); return x * np.sin(np.pi * t / dur) ** 2 * .5
def thud(f=70, dur=.5): n = int(dur * SR); t = np.arange(n) / SR; return lp(np.sin(2 * np.pi * (f * 1.6) * t) * np.exp(-t / .06) + lp(rs.randn(n), 350) * np.exp(-t / .015) * .5, 900) * .5
def metal_slam(dur=1.8):
    n = int(dur * SR); t = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * fr * t + rs.rand() * 6) * np.exp(-t / dd) for fr, dd in ((92, .5), (183, .35), (411, .25), (877, .15), (1530, .08))) / 3
    return np.tanh((x + lp(rs.randn(n), 900) * np.exp(-t / .05)) * 1.6) * .8
def clunk(): n = int(.25 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 240 * t) * np.exp(-t / .03) + bp(rs.randn(n), 800, 4000) * np.exp(-t / .01)) * .6
def tick(): n = int(.05 * SR); t = np.arange(n) / SR; return (bp(rs.randn(n), 1200, 3500) * np.exp(-t / .003) * .5 + np.sin(2 * np.pi * 1300 * t) * np.exp(-t / .008) * .6) * .4
def munch(): n = int(.18 * SR); return bp(rs.randn(n), 900, 5000) * (rs.rand(n) > .6) * env(n, .003, .06) * .8
def pop(): n = int(.12 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * np.cumsum(500 + 1500 * t / .12) / SR) * np.exp(-t / .03) + bp(rs.randn(n), 1000, 6000) * np.exp(-t / .008)) * .5
def cork(): n = int(.3 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 9) + 120) / SR) * np.exp(-t / .08) * .7
def breath(dur=.5): n = int(dur * SR); t = np.arange(n) / SR; return bp(rs.randn(n), 400, 2500) * np.sin(np.pi * t / dur) ** 1.5 * .25
def scrape(dur=.6): n = int(dur * SR); return bp(rs.randn(n), 2000, 7000) * (.5 + .5 * np.sin(np.arange(n) / SR * 2 * np.pi * 14)) * env(n, .02, dur * .5) * .25
def sparkle(dur=.6): n = int(dur * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * t) * np.exp(-((t - o) % .6) / .05) * (t > o) for f, o in ((2637, 0), (3136, .06), (3951, .12))) * .08
def rain(n): return lp(hp(rs.randn(n), 500), 4500) * .07  # soft hiss; synthesized droplets read as beeps, plain loud noise as applause
def room(n, f=500, g=.06): return lp(rs.randn(n), f) * g
def murmur(n): x = bp(np.tile(KIDS, n // len(KIDS) + 1)[:n], 250, 1800); return x * .5
def cheer(n):  # crowd cheering: layered kids recording, brighter, with swells
    x = np.tile(KIDS, n // len(KIDS) + 2); y = x[:n] + np.roll(x, SR * 3)[:n] * .8; t = np.arange(n) / SR
    return bp(y, 300, 6000) * (.8 + .2 * np.sin(2 * np.pi * t / 2.3))

S = np.zeros((N, 2))  # foley/ambience bus (near mono)
def place(x, t, g=1.0, pan=0.0, bus=None):
    bus = S if bus is None else bus; i = int(t * SR)
    if i < 0 or i >= N: return
    x = x[:N - i] * g; bus[i:i + len(x), 0] += x * (1 - max(0, pan) * .35); bus[i:i + len(x), 1] += x * (1 + min(0, pan) * .35)
def steps(t0, t1, L, every=.45, g=.35, pan=0.0):
    t = t0
    while t < t1: place(pick(L), t, g * (.8 + .4 * rs.rand()), pan); t += every * (.9 + .2 * rs.rand())

# ---------- beds from the shot list ----------
BED = np.zeros((N, 2)); fade = int(.06 * SR)
def bedseg(t0, t1, x, g):
    i0, i1 = max(0, int(t0 * SR)), min(N, int(t1 * SR)); n = i1 - i0
    if n <= 0: return
    y = np.tile(x, n // len(x) + 1)[:n] * g; k = min(fade, n // 2); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
    BED[i0:i1, 0] += y; BED[i0:i1, 1] += np.roll(y, 240)
L60 = 60 * SR
def norm_rms(x, db=-28.0):  # every bed loop at a fixed level so gaps never fall into dead air
    r = np.sqrt(np.mean(x ** 2)) + 1e-12; return x * (10 ** (db / 20) / r)
birdsL = norm_rms(np.tile(BIRDS, L60 // len(BIRDS) + 1)[:L60]); kidsL = norm_rms(murmur(L60)); roomL = norm_rms(room(L60, 500)); cheerL = norm_rms(cheer(L60))
rainL = norm_rms(rain(L60)); ventL = norm_rms(bp(rs.randn(L60), 300, 2500)); humL = norm_rms(np.sin(2 * np.pi * 120 * np.arange(L60) / SR) * .3 + room(L60, 300))
lockL = norm_rms(bp(rs.randn(L60), 150, 900)); muffL = norm_rms(lp(cheer(L60), 600))
parade_beats = {12, 30, 31, 39, 41}
# a location key per shot; consecutive shots with the same key share one continuous loop (no restart on every cut)
def key(s):
    st, b0 = s['set'], s['b0']
    if st == 'town': return 'parade' if b0 in parade_beats else ('rain' if s['mode'] == 'morning' else 'street')
    return st
BEDS = {'street': [(birdsL, 1.0), (kidsL, .35)], 'parade': [(cheerL, 1.2)], 'rain': [(rainL, 1.0), (birdsL, .3)], 'school': [(kidsL, .9), (roomL, .5)],
        'lobby': [(roomL, .8), (kidsL, .4)], 'vault': [(humL, .7), (ventL, .6)], 'lock': [(lockL, 1.0)], 'home': [(roomL, .9)], 'purse': [(muffL, .9)]}
runs = []
for s_ in SH:
    k_ = key(s_); t0, t1 = max(0, s_['t0']), s_['t1']
    if runs and runs[-1][0] == k_ and abs(runs[-1][2] - t0) < .1: runs[-1][2] = t1
    else: runs.append([k_, t0, t1, s_['flashback']])
for k_, t0, t1, fb in runs:
    for x, g in BEDS[k_]: bedseg(t0, t1 if t1 < D - .05 else D, np.roll(x, int(t0 * SR) % len(x)), g * (.6 if fb else 1.0))
# vault tension: the room tone rises +6 dB from "Ten minutes left" to the rescue (no music, so the bed carries the clock)
_t = np.arange(N) / SR; _ramp = 1 + np.clip((_t - wt(25, 0)) / (wt(37, 0) - wt(25, 0)), 0, 1) * (10 ** (6 / 20) - 1)
_ramp[_t > wt(38, 0)] = 1; _ramp[(_t > wt(30, 0) - .1) & (_t < wt(33, 0))] = 1
BED *= _ramp[:, None]
# ---------- cues (literal foley on the spoken nouns and verbs) ----------
place(whoosh(.5), 0.0, .5); place(thud(60, .6), 0.02, .35)                       # open hot
place(pick(CLOTH), wt(0, 7) - .45, .5); place(thud(110, .25), wt(0, 7) - .42, .25)  # bump
place(shrink(), wt(0, 9), .55)                                                     # "shrink"
place(poof(), wt(1, 11) - .05, .6)                                                 # "vanish"
place(pick(CLOTH), wt(2, 0), .4); place(thud(120, .2), wt(2, 0) + .05, .2)
place(DOG[:int(.9 * SR)], wt(2, 4) + .1, .45)                                      # dog yelp
steps(wt(3, 0), wt(3, 6), FS_CON, .55, .5)                                          # mayor's heavy steps
place(pick(CLOTH), wt(3, 9) - .1, .5); place(thud(90, .35), wt(3, 9), .3)           # push
place(clunk(), wt(4, 15) + .1, .3)                                                   # purse clasp
for i in range(9): place(shrink(1500 - i * 60, 420, .14), wt(5, 4) + i * (wt(5, 8) - wt(5, 4)) / 9, .32)  # 70 sorries
steps(wt(5, 8), wt(6, 0), FS_CON, .12, .08)                                         # tiny burglar steps
steps(wt(6, 2), wt(7, 0), [lp(x, 1500) for x in FS_CON], .5, .45, .3)                                      # giant passing
place(pick(KN_M), wt(7, 0) + .15, .45)                                              # bump into door
place(munch(), wt(7, 13) + .05, .2)                                                 # sandwich
for i in range(7): place(tick(), wt(8, 0) + i * .07, .35)                           # counter 40 -> 47
steps(wt(9, 4), wt(11, 0), FS_WOOD, .55, .45)                                       # Milo's big steps
place(thud(80, .4), wt(10, 0) + (wt(11, 0) - wt(10, 0)) * .55, .3)                  # ducks under the door frame
place(pick(CLOTH), wt(11, 2) + .1, .5); place(thud(90, .4), wt(11, 2) + .3, .4)     # bump, kid falls
place(pick(CLOTH), wt(12, 3), .5); place(thud(70, .3), wt(12, 3), .25)              # sat on
for k in range(3): place(munch(), wt(12, 15) + k * .16, .3)                         # cake
for k in range(3): place(munch(), wt(12, 16) + k * .14, .3)                         # twice
place(sparkle(), wt(13, 4), .5)
place(scrape(.7), wt(14, 1), .5); place(pick(CREAK), wt(14, 3), .2)                 # crawl through a keyhole
place(pick(PLATE), wt(14, 9), .5)                                                   # coin
steps(wt(15, 0), wt(15, 4), FS_CON, .3, .12)
place(metal_slam(), wt(15, 9) - .1, .7)                                             # vault slams (boom 1)
place(pick(CREAK), wt(16, 0), .35); place(clunk(), wt(16, 2), .5)
for i in range(6): place(tick(), wt(16, 6) + i * .5, .4)                            # time lock
for i in range(8): place(pick(PLATE), wt(17, 0) + i * .28, .25); place(thud(150, .2), wt(17, 0) + i * .28, .2)  # pounding
for i in range(28): place(pick(FS_CON), wt(18, 0) + i * .13, .25, rs.uniform(-.4, .4))  # the town runs
place(whoosh(.35, 800, 5000), wt(18, 7) - .1, .35)
place(lp(cheer(int(1.6 * SR)), 2500), wt(19, 3) - .1, .5)                           # "just say sorry!"
for t in (wt(20, 10), wt(20, 12), wt(20, 13)): place(shrink(1300, 360, .22), t, .5); place(shrink(1500, 500, .18), t + .08, .3)
place(cork(), wt(21, 2), .6); steps(wt(21, 3), wt(22, 0), PLATE, .12, .12)          # stuck like corks, kicking
place(lp(cheer(int(1.2 * SR)), 1200), wt(22, 3), .25)                               # everyone turns
for t in (wt(24, 4), wt(24, 7)): place(shrink(1200, 300, .26), t, .6)               # my two sorries
place(scrape(.9), wt(24, 10), .5)
for t in np.arange(wt(25, 0), wt(25, 7), .42): place(breath(.32), t, .45)           # breathing fast
# the clock: ticks while air runs out (every second, faster near the end), not under the flashback
def tick_span(t0, t1, every):
    for t in np.arange(t0, t1, every): place(tick(), t, .18)
tick_span(wt(17, 3), wt(29, 5) - .05, 1.0); tick_span(wt(33, 0), wt(36, 6), .5); tick_span(wt(36, 6), wt(38, 0), .25)
for t in np.arange(wt(26, 0), wt(29, 4), .95): place(HEART[:int(.9 * SR)], t, .5)  # heartbeat into the twist
place(whoosh(.6, 200, 3000), wt(29, 5) - .35, .45); place(thud(55, .9), wt(29, 5), .45)  # twist hit (boom 2)
place(whoosh(.7, 300, 2500), wt(30, 0) - .2, .3); place(whoosh(.7, 300, 2500), wt(33, 0) - .2, .3)  # into / out of the flashback
steps(wt(31, 0), wt(31, 6), FS_CON, .3, .35)                                         # marching boots
for b in (34, 35):  # every "sorry" Milo says shrinks him
    for j, w in enumerate(BE[b]['words']):
        if w[0].lower().startswith('sorr'): place(shrink(1300 - 40 * j, 320, .22), w[1], .5)
for i in range(18): place(shrink(1600 - i * 40, 400, .1), wt(35, 3) + i * .055, .22)  # "eighty-three times"
for w in (0, 2, 4, 6): place(shrink(900, 200, .35), wt(36, w), .6)
place(thud(140, .3), wt(37, 4) + .2, .3)                                            # collapses
steps(wt(38, 0), wt(39, 0), FS_CON, .2, .08); place(scrape(1.2), wt(38, 7), .35); place(breath(.6), wt(38, 9), .5)
place(whoosh(.5), wt(39, 0) - .25, .4); place(cheer(int(2.2 * SR)), wt(39, 0) - .1, .3)  # out: the town cheers
place(pick(CLOTH), wt(39, 7), .4)
for i in range(6): place(pop(), wt(41, 0) + i * .4 + rs.rand() * .2, .25, rs.uniform(-.5, .5))  # confetti
place(sparkle(), wt(41, 6), .5)

# ---------- voice chain ----------
vo, _ = sf.read('audio/vo.wav'); vo = vo[:N] if len(vo) >= N else np.pad(vo, (0, N - len(vo)))
def eq(x, pts):  # zero-phase EQ: pts = [(Hz, dB), ...] interpolated on log frequency
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); lf = np.log10(np.maximum(f, 1)); P = np.array(pts, float)
    g = 10 ** (np.interp(lf, np.log10(P[:, 0]), P[:, 1]) / 20); return np.fft.irfft(X * (g[:, None] if X.ndim > 1 else g), n=len(x), axis=0)
VOICE_EQ = [(40, -36), (80, -18), (120, -6), (200, -3.5), (300, -2.5), (500, -1), (900, 0), (1800, 1), (3500, 1), (5000, 1), (7000, 0), (9000, 1), (14000, 2)]  # tuned for ElevenLabs 'Chris'
vo = eq(vo, VOICE_EQ)
def follow(x, att, rel):
    a = np.abs(x); hop = 240; n = len(a) // hop; e = a[:n * hop].reshape(n, hop).max(1); o = np.zeros(n); ka, kr = np.exp(-hop / SR / att), np.exp(-hop / SR / rel); v = 0
    for i in range(n): v = ka * v + (1 - ka) * e[i] if e[i] > v else kr * v + (1 - kr) * e[i]; o[i] = v
    return np.interp(np.arange(len(x)), np.arange(n) * hop + hop / 2, o)
ev = follow(vo, .005, .12); thr = .05; vo = vo * np.where(ev > thr, (thr / np.maximum(ev, 1e-6)) ** (1 - 1 / 4), 1.0); vo = vo / np.abs(vo).max() * .8
vf = follow(vo, .05, .3); act = np.clip((vf - .01) / .03, 0, 1)
duck_bed = 1 - .3 * act; duck_sfx = 1 - .5 * act                      # beds 3 dB, foley 6 dB under speech
gate = np.ones(N); t29 = wt(29, 5); i0, i1 = int((t29 - .02) * SR), int((t29 + .7) * SR); gate[i0:i1] = 0; r = int(.4 * SR); gate[i1:i1 + r] = np.linspace(0, 1, r)  # hard stop on the twist word
BG_EQ = [(40, -30), (80, -12), (150, -6), (250, -4), (400, 0)]; BED = eq(BED, BG_EQ); S = eq(S, BG_EQ)
out = np.stack([vo, vo], 1) + BED * (duck_bed * gate)[:, None] + S * duck_sfx[:, None] * .6
import os
if os.environ.get('STEMS'):
    for nm, x in (('vo', np.stack([vo, vo], 1)), ('bed', BED), ('sfx', S * .6)): sf.write(f'audio/stem_{nm}.wav', x.astype(np.float32), SR, subtype='FLOAT')
out /= np.abs(out).max() / .9
sf.write('audio/mix_raw.wav', out.astype(np.float32), SR, subtype='FLOAT'); print('mix', round(D, 2), 's')
