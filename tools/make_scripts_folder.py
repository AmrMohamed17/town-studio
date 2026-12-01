# Builds scripts/: every viral reference script (ranked by likes) and our own episode scripts.
# usage: python3 tools/make_scripts_folder.py   (reads notes/refs/**, notes/refs/batch02/reports/script.md, episodes/*/narration2.json)
import json, re, os, glob
os.makedirs('scripts/viral', exist_ok=True); os.makedirs('scripts/ours', exist_ok=True)
meta = {}
for f, pre in (('notes/refs/index.jsonl', ''), ('notes/refs/batch02/index.jsonl', 'b2-')):
    for l in open(f):
        if l.strip(): d = json.loads(l); meta[d['id'].replace('b2-', '')] = d
rows = {}  # the script analyst's per-reel numbers
for l in open('notes/refs/batch02/reports/script.md'):
    c = [x.strip() for x in l.strip().strip('|').split('|')]
    if len(c) == 10 and re.match(r'^(r\d\d|t\d)$', c[0]): rows[c[0]] = c
def likes_txt(n): return f'{n/1e6:.2f}M' if n >= 1e6 else f'{round(n/1e3)}K'
items = []
for tf in sorted(glob.glob('notes/refs/*.transcript.txt') + glob.glob('notes/refs/batch02/*.transcript.txt')):
    rid = os.path.basename(tf).split('.')[0]; m = meta.get(rid, {}); lines = [l.rstrip() for l in open(tf) if l.strip()]
    text = ' '.join(re.sub(r'^\[\s*[\d.]+\]\s*', '', l) for l in lines)
    items.append((m.get('likes') or 0, rid, m, lines, text))
items.sort(key=lambda x: -x[0])
index = []
for rank, (lk, rid, m, lines, text) in enumerate(items, 1):
    cap = (m.get('caption') or '').split('\n')[0].strip(); title = re.sub(r'#\S+', '', cap).strip() or rid
    slug = re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')[:40]; fn = f'{rank:02d}_{rid}_{likes_txt(lk)}_{slug}.md'
    r = rows.get(rid); words = len(text.split()); dur = float(re.match(r'\[\s*([\d.]+)', lines[-1]).group(1)) if lines else 0
    out = [f'# {title}', '', f'- Channel: {m.get("channel", "?")}', f'- Likes: {lk:,}' + (f', comments: {m["comments"]:,}' if m.get('comments') else ''), f'- Link: {m.get("url", "")}', f'- Words: {words}']
    if r: out += [f'- Analyst numbers: {r[2]} s, {r[3]} words/s, median sentence {r[4]} words, {r[5]} number words, {r[6]} pauses over 0.5 s, inciting event at {r[7]}%, twist at {r[8]}%', f'- Ending: {r[9]}']
    out += ['', '## Script (seconds from the start)', ''] + [f'    {l}' for l in lines] + ['', '## As plain text', '', text, '']
    open(f'scripts/viral/{fn}', 'w').write('\n'.join(out))
    index.append((rank, rid, title, m.get('channel', ''), lk, r, fn))
# our own episodes
ours = []
for ep, name, nf in (('01', 'Shadow Town', 'episodes/ep01/narration2.json'), ('02', 'Sorry Shrinks', 'episodes/ep02c/narration2.json')):
    N = json.load(open(nf)); acts = {}
    for b in N['beats']:
        if b.get('text'): acts.setdefault(b['sec'], []).append(b['text'])
    words = sum(len(t.split()) for a in acts.values() for t in a)
    out = [f'# Episode {ep}: {name}', '', f'- Words: {words}', '- Voice styles per act (Gemini Puck):'] + [f'  - {k}: {v}' for k, v in N['styles'].items()] + ['']
    for k, ts in acts.items(): out += [f'## Act {k}', ''] + ts + ['']
    fn = f'ep{ep}_{name.lower().replace(" ", "_")}.md'; open(f'scripts/ours/{fn}', 'w').write('\n'.join(out)); ours.append((ep, name, words, fn))
L = ['# Scripts', '', 'How to write a new one: [HOW_TO_WRITE.md](HOW_TO_WRITE.md). The reference scripts are transcribed from other creators\' reels for study only: never copy a premise or a line.', '',
     '## Viral references, ranked by likes', '', '| # | Reel | Channel | Likes | Length | Words/s | Inciting | Twist | Ending |', '|---|---|---|---|---|---|---|---|---|']
for rank, rid, title, ch, lk, r, fn in index:
    L.append(f'| {rank} | [{title}](viral/{fn}) | {ch} | {likes_txt(lk)} | ' + (f'{r[2]} s | {r[3]} | {r[7]}% | {r[8]}% | {r[9]} |' if r else '| | | | |'))
L += ['', '## Our episodes', ''] + [f'- [Episode {ep}: {name}](ours/{fn}) ({w} words)' for ep, name, w, fn in ours]
L += ['', 'Regenerate this folder with `python3 tools/make_scripts_folder.py` (it rewrites everything except HOW_TO_WRITE.md).', '']
open('scripts/README.md', 'w').write('\n'.join(L)); print(len(index), 'viral scripts,', len(ours), 'episodes')
