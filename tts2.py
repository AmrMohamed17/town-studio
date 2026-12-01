import json,sys,base64,urllib.request
# usage: python tts2.py <keyfile|-> <out.wav> [model] [voice]  (reads narration2.json in the current directory)
# keyfile '-' = the key is a network secret the proxy injects for generativelanguage.googleapis.com (header x-goog-api-key)
key='proxy-injected' if sys.argv[1]=='-' else open(sys.argv[1]).read().strip(); out=sys.argv[2]; model=sys.argv[3] if len(sys.argv)>3 and sys.argv[3] else 'gemini-3.8-flash-tts'; voice=sys.argv[4] if len(sys.argv)>4 else 'Puck'
N=json.load(open('narration2.json')); content=[]; cur=None
import os
ONLY=os.environ.get('ACTS')  # e.g. ACTS=E records only those acts
for b in N['beats']:
    if not b['text'] or (ONLY and b['sec'] not in ONLY): continue
    if cur and cur[0]==b['sec']: cur[1].append(b['text'])
    else: cur=[b['sec'],[b['text']]]; content.append(cur)
content=[{"type":"text","text":' '.join(t),"annotations":[{"type":"speech_metadata","style":N['styles'][s]}]} for s,t in content]
body={"model":model,"input":[{"type":"user_input","content":content}],"response_format":{"type":"audio"},"generation_config":{"speech_config":[{"voice":voice}]}}
r=urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/interactions',data=json.dumps(body).encode(),headers={'x-goog-api-key':key,'Content-Type':'application/json'})
try: d=json.loads(urllib.request.urlopen(r,timeout=600).read())
except urllib.error.HTTPError as e: print('HTTP',e.code,e.read().decode()[:300]); sys.exit(1)
for s in d.get('steps',[]):
    if s.get('type')=='model_output':
        for c in s.get('content',[]):
            if c.get('type')=='audio': open(out,'wb').write(base64.b64decode(c['data'])); print('ok',out)
