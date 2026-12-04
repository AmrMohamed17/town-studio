#!/usr/bin/env python3
"""Gemini watches videos (picture and sound) and answers a prompt. The user, 2026-12-04: "make it watch the videos ... then use its
opinion when you [make] the video later". Used for (1) breaking down viral reference reels, (2) reviewing our previews against them,
(3) judging scripts against what it saw.

usage: python3 -I tools/gemini_watch.py <prompt.txt> <out.md> [video.mp4 | audio.m4a/.wav ...] [--text extra.md ...] [--model NAME]
  - the key comes from the environment's network secret (the proxy injects x-goog-api-key for generativelanguage.googleapis.com);
  - several videos can go in one request (e.g. a reference and our preview, to compare);
  - --text files are added as plain text after the videos (scripts, earlier analyses);
  - models are tried in order until one answers (pro first, then flash).
"""
import json, sys, time, os, urllib.request

B = 'https://generativelanguage.googleapis.com'
def req(url, data=None, headers=None, method=None, timeout=600):
    h = {'x-goog-api-key': 'proxy-injected'}; h.update(headers or {})
    r = urllib.request.Request(url, data=data, headers=h, method=method)
    try:
        with urllib.request.urlopen(r, timeout=timeout) as f: return f.status, dict(f.headers), f.read()
    except urllib.error.HTTPError as e: return e.code, dict(e.headers), e.read()

MIME = {'.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.mp3': 'audio/mp3'}
def upload(path):
    size = os.path.getsize(path); mime = MIME.get(os.path.splitext(path)[1].lower(), 'video/mp4')
    s, h, b = req(B + '/upload/v1beta/files', data=json.dumps({'file': {'display_name': os.path.basename(path)}}).encode(),
                  headers={'X-Goog-Upload-Protocol': 'resumable', 'X-Goog-Upload-Command': 'start', 'X-Goog-Upload-Header-Content-Length': str(size),
                           'X-Goog-Upload-Header-Content-Type': mime, 'Content-Type': 'application/json'})
    u = next((v for k, v in h.items() if k.lower() == 'x-goog-upload-url'), None)
    if not u: raise SystemExit(f'upload start failed {s} {b[:300]}')
    s, h, b = req(u, data=open(path, 'rb').read(), headers={'Content-Length': str(size), 'X-Goog-Upload-Offset': '0', 'X-Goog-Upload-Command': 'upload, finalize'})
    f = json.loads(b)['file']
    while f.get('state') == 'PROCESSING':
        time.sleep(4); s, h, b = req(B + '/v1beta/' + f['name']); f = json.loads(b)
    if f.get('state') != 'ACTIVE': raise SystemExit(f'file not active: {f}')
    return f['uri'], mime

if __name__ == '__main__':
    a = sys.argv[1:]; prompt, out = open(a[0]).read(), a[1]; vids, texts, models = [], [], ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-flash-latest', 'gemini-2.5-flash']   # Pro models: 429 on this key (free tier)
    i = 2
    while i < len(a):
        if a[i] == '--text': texts.append(a[i + 1]); i += 2
        elif a[i] == '--model': models = [a[i + 1]] + models; i += 2
        else: vids.append(a[i]); i += 1
    parts = []
    for v in vids:
        uri, mime = upload(v); parts += [{'text': f"{'AUDIO' if mime.startswith('audio') else 'VIDEO'}: {os.path.basename(v)}"}, {'fileData': {'mimeType': mime, 'fileUri': uri}}]
    for t in texts: parts.append({'text': f'TEXT FILE {os.path.basename(t)}:\n' + open(t).read()})
    parts.append({'text': prompt})
    body = {'contents': [{'parts': parts}], 'generationConfig': {'temperature': .4}}
    for model in models:
        for attempt in range(4):
            s, h, b = req(B + f'/v1beta/models/{model}:generateContent', data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
            try: d = json.loads(b)
            except Exception: print(model, 'empty answer', s); time.sleep(30); continue
            if 'error' in d:
                print(model, 'ERR', d['error'].get('code'), d['error']['message'][:160]);
                if d['error'].get('code') in (500, 503): time.sleep(30 + 15 * attempt); continue
                break
            t = ''.join(p.get('text', '') for p in d['candidates'][0]['content']['parts'])
            open(out, 'w').write(f'<!-- model: {model} -->\n' + t); print(model, 'ok', len(t)); raise SystemExit(0)
    raise SystemExit('no model answered')
