# Splice a separately recorded act into a full take, in the pause before that act's first word.
# If the act is not the last one, the rest of the take is kept: it is joined back in the pause before the next act.
# usage: python tools/splice_act.py <full.wav> <align_of_full.json> <act.wav> <ACT letter> <out.wav>
# Episode 2: python tools/splice_act.py audio/narr2_p1.wav audio/align2_p1.json audio/narr2_pE.wav E audio/narr2_p2.wav
# (then align the result again: python align2.py audio/narr2_p2.wav p2)
import sys, json, numpy as np, soundfile as sf
full, al, part, act, out = sys.argv[1:6]
N = json.load(open('narration2.json')); A = json.load(open(al))
e0 = min(b['i'] for b in N['beats'] if b['sec'] == act)
k = next(i for i, e in enumerate(A['exp']) if e[1] == e0); s_e = A['T'][k][0]; prev_end = A['T'][k - 1][1]
a, sr = sf.read(full); b, sr2 = sf.read(part); assert sr == sr2, 'both takes must have the same sample rate'
cut = int(((prev_end + s_e) / 2) * sr)                      # middle of the pause before the act
first = int(np.argmax(np.abs(b) > .02)); st = max(0, first - int(.12 * sr))
last = len(b) - int(np.argmax(np.abs(b[::-1]) > .02)); bt = b[st:min(len(b), last + int(.12 * sr))]
parts = [a[:cut] * np.r_[np.ones(cut - 240), np.linspace(1, 0, 240)], np.zeros(int(.25 * sr)), bt]
nxt = [b2['i'] for b2 in N['beats'] if b2['sec'] > act]
if nxt:                                                      # a middle act: keep the rest of the take, from the pause before the next act
    e1 = min(nxt); k1 = next(i for i, e in enumerate(A['exp']) if e[1] == e1); cut2 = int(((A['T'][k1 - 1][1] + A['T'][k1][0]) / 2) * sr)
    rest = a[cut2:].copy(); rest[:240] *= np.linspace(0, 1, 240); parts += [np.zeros(int(.25 * sr)), rest]
o = np.concatenate(parts)
sf.write(out, o, sr, subtype='PCM_16'); print('cut at', round(cut / sr, 2), 's; total', round(len(o) / sr, 2), 's ->', out)
