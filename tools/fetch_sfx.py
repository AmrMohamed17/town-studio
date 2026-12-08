"""Fetch CC0 sound candidates from Openverse (Freesound previews) for a list of needs.
usage: .venv/bin/python -I tools/fetch_sfx.py needs.json outdir   (needs: {"name": ["query", max_seconds, n]})
Writes outdir/<name>_<k>.mp3 and outdir/manifest.json (id, title, creator, licence, landing page)."""
import json, sys, time, urllib.request, urllib.parse, pathlib
needs = json.load(open(sys.argv[1])); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
man = json.load(open(out / 'manifest.json')) if (out / 'manifest.json').exists() else {}
for name, (q, maxs, n) in needs.items():
    if any(k.startswith(name + '_') for k in man): continue
    u = 'https://api.openverse.org/v1/audio/?' + urllib.parse.urlencode({'q': q, 'license': 'cc0', 'page_size': 20})
    try: res = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'sfx-fetch'}), timeout=60).read())['results']
    except Exception as e: print(name, 'ERR', e); time.sleep(5); continue
    k = 0
    for r in res:
        d = (r.get('duration') or 0) / 1000
        if not r.get('url') or d == 0 or d > maxs or r.get('license') != 'cc0': continue
        f = out / f'{name}_{k}.mp3'
        try: f.write_bytes(urllib.request.urlopen(urllib.request.Request(r['url'], headers={'User-Agent': 'sfx-fetch'}), timeout=60).read())
        except Exception as e: print(' dl fail', e); continue
        man[f.stem] = {'id': r['id'], 'title': r['title'], 'creator': r.get('creator'), 'license': 'CC0', 'provider': r.get('provider'), 'page': r.get('foreign_landing_url'), 'dur': d}
        k += 1; time.sleep(.5)
        if k >= n: break
    print(name, k); json.dump(man, open(out / 'manifest.json', 'w'), indent=1)
