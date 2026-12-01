#!/usr/bin/env python3
"""Lint a narration script (narration2.json format) against notes/playbook.md section 1.

usage: python3 tools/script_lint.py <narration.json> [words_per_second=3.25]
(3.25 words/s = Gemini Puck at tempo 1.07 with .24 s pauses, the pace the user approved; the references run 4.0-4.5)
Beats: {i, sec, role, text, payoff_of?}. Positions are estimated from cumulative word counts.
"""
import json, re, sys, statistics as st

NUM = set("""zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen
sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand
million billion once twice first second third half dozen""".split())

def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower())
    if not w: return 0
    if len(w) <= 3: return 1
    w = re.sub(r'(?:[^laeiouy]es|ed|[^laeiouy]e)$', '', w)
    w = re.sub(r'^y', '', w)
    return max(1, len(re.findall(r'[aeiouy]{1,2}', w)))

def words(t): return re.findall(r"[A-Za-z0-9][A-Za-z0-9'\-]*", t)

def main():
    path = sys.argv[1]; wps = float(sys.argv[2]) if len(sys.argv) > 2 else 3.25
    N = json.load(open(path)); beats = N['beats']
    allw = [w for b in beats for w in words(b['text'])]
    total = len(allw); dur = total / wps
    text = ' '.join(b['text'] for b in beats)
    sents = [s for s in re.split(r'(?<=[.!?])\s+', text) if words(s)]
    sl = [len(words(s)) for s in sents]
    nsyl = sum(syl(w) for w in allw)
    fk = 0.39 * total / len(sents) + 11.8 * nsyl / total - 15.59
    poly = sum(1 for w in allw if syl(w) >= 3) / total
    nums = sum(1 for w in allw if w.lower().strip("'") in NUM or re.match(r'^\d', w) or re.match(r'^(\w+)-(one|two|three|four|five|six|seven|eight|nine)$', w.lower()))
    you = sum(1 for w in allw if w.lower() in ('you', "you're", 'your', "you've", "you'll", 'yourself'))
    # role positions
    cum = 0; pos = {}
    for b in beats:
        r = b.get('role', '?'); pos.setdefault(r, cum / total * 100); cum += len(words(b['text']))
    # repeated phrases (refrain candidates): 3+ word n-grams appearing 2+ times
    lw = [w.lower() for w in allw]; reps = {}
    for n in (5, 4, 3):
        for k in range(len(lw) - n + 1):
            g = ' '.join(lw[k:k + n]); reps[g] = reps.get(g, 0) + 1
    refr = sorted({g: c for g, c in reps.items() if c >= 2 and not any(g in h and g != h for h in reps if reps[h] >= 2 and len(h) > len(g))}.items(), key=lambda x: -len(x[0]))[:8]
    first = words(sents[0]); last = words(sents[-1])
    hook_t = len(first) / wps
    checks = [
        ('words 280-330 (about 90-100 s)', 280 <= total <= 330, total),
        ('est. duration 85-102 s', 85 <= dur <= 102, f'{dur:.0f} s'),
        ('hook 8-14 words', 8 <= len(first) <= 14, len(first)),
        ('hook done by 3.5 s', hook_t <= 3.5, f'{hook_t:.1f} s'),
        ('problem (difference) <= 15%', pos.get('difference', 99) <= 15, f"{pos.get('difference', -1):.0f}%"),
        ('inciting 30-40%', 30 <= pos.get('inciting', 0) <= 40, f"{pos.get('inciting', -1):.0f}%"),
        ('question 55-65%', 55 <= pos.get('question', 0) <= 65, f"{pos.get('question', -1):.0f}%"),
        ('twist 68-78%', 68 <= pos.get('twist', 0) <= 78, f"{pos.get('twist', -1):.0f}%"),
        ('climax after twist', pos.get('climax', 0) > pos.get('twist', 100), f"{pos.get('climax', -1):.0f}%"),
        ('number words >= 14', nums >= 14, nums),
        ('"you" <= 1.5/100 words', you / total * 100 <= 1.5, f'{you} ({you / total * 100:.1f}/100)'),
        ('median sentence 5-8 words', 5 <= st.median(sl) <= 8, st.median(sl)),
        ('longest sentence <= 18', max(sl) <= 18, max(sl)),
        ('last sentence <= 10 words', len(last) <= 10, len(last)),
        ('FK grade <= 3.5', fk <= 3.5, f'{fk:.1f}'),
        ('3+ syllable words <= 7%', poly <= .07, f'{poly * 100:.1f}%'),
        ('refrain (repeated 3+ word phrase)', bool(refr), len(refr)),
    ]
    fails = 0
    for name, ok, val in checks:
        fails += not ok
        print(f"{'OK ' if ok else 'BAD'}  {name:36s} {val}")
    print('\nrole positions:', ', '.join(f'{r} {p:.0f}%' for r, p in pos.items()))
    print('repeated phrases:', '; '.join(f'"{g}" x{c}' for g, c in refr))
    long = [(n, s) for n, s in zip(sl, sents) if n > 15]
    if long: print('sentences > 15 words:', *[f'  {n}: {s}' for n, s in long], sep='\n')
    missing = [b['i'] for b in beats if 'role' not in b]
    if missing: print('beats without role:', missing)
    print(f'\n{fails} check(s) failed')

if __name__ == '__main__':
    main()
