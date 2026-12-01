# ElevenLabs forced alignment -> audio/align2_<tag>.json (same format as align2.py), exact word boundaries.
# usage: python3 tools/align_el.py <take.wav> <take.mp3 or wav to upload> <tag>   (key injected by the proxy)
import json, re, sys, difflib, subprocess, soundfile as sf
wav, up, tag = sys.argv[1:4]; N = json.load(open('narration2.json'))
txt = ' '.join(b['text'] for b in N['beats'] if b['text'])
r = subprocess.run(['curl', '-s', '-X', 'POST', 'https://api.elevenlabs.io/v1/forced-alignment', '-H', 'xi-api-key: proxy-injected', '-F', f'file=@{up}', '--form-string', f'text={txt}'], capture_output=True, text=True)
d = json.loads(r.stdout); W = [w for w in d['words'] if w['text'].strip()]
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
exp = [(norm(w), b['i'], w) for b in N['beats'] for w in re.sub(r'<[^>]*>', '', b['text']).split() if norm(w)]
sm = difflib.SequenceMatcher(a=[e[0] for e in exp], b=[norm(w['text']) for w in W], autojunk=False); match = {}
for blk in sm.get_matching_blocks():
    for k in range(blk.size): match[blk.a + k] = blk.b + k
T = [[W[match[i]]['start'], W[match[i]]['end']] if i in match else None for i in range(len(exp))]
for i, t in enumerate(T):
    if t is None: p = next((T[j][1] for j in range(i - 1, -1, -1) if T[j]), 0); T[i] = [p, p + .2]
sr = sf.info(wav).samplerate
json.dump({'exp': exp, 'T': T, 'sr': sr, 'source': 'elevenlabs-forced-alignment'}, open(f'audio/align2_{tag}.json', 'w'))
print(tag, 'matched', len(match), 'of', len(exp), '| mean loss', round(float(d.get('loss', 0)), 3))
