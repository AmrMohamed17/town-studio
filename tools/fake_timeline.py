#!/usr/bin/env python3
"""Provisional timeline from a script, so shots can be built before the narration exists.
usage: python3 tools/fake_timeline.py <narration.json> <out timeline.json> [syll_per_s=6.6]
Word lengths follow syllable counts; gaps follow notes/playbook.md (comma .13, sentence .19, act change .3).
Replace with the real timeline from build_vo2.py once the voice is recorded (beat indices stay the same)."""
import json, re, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from script_lint import syl
N = json.load(open(sys.argv[1])); rate = float(sys.argv[3]) if len(sys.argv) > 3 else 6.6
t = 0.0; beats = []; prev = None
for b in N['beats']:
    if prev is not None: t += .30 if b['sec'] != prev else .19
    prev = b['sec']; words = []; start = t
    for w in b['text'].split():
        d = max(.14, syl(w) / rate); words.append([w, round(t, 3), round(t + d, 3)]); t += d
        if w[-1] in ',;:': t += .13
        elif w[-1] in '.!?' and w is not b['text'].split()[-1]: t += .19
    beats.append({**b, 'start': round(start, 3), 'end': round(t, 3), 'words': words})
json.dump({'fps': 30, 'duration': round(t + .25, 3), 'provisional': True, 'beats': beats}, open(sys.argv[2], 'w'))
print(f'{len(beats)} beats, {t + .25:.1f} s')
