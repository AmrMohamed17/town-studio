import urllib.parse, json, sys, base64, urllib.request
# tts2.py with a delivery per mood: contiguous narrator beats that share a 'mood' are one chunk, each chunk annotated with
# narration2.json 'moods'[mood], all in ONE request (one natural take). Episode 5 v2 on (the user: slower in intense
# moments, faster in happy ones).  usage: python tts3.py <keyfile> <out.wav> [model] [voice]
key=open(sys.argv[1]).read().strip(); out=sys.argv[2]
model=sys.argv[3] if len(sys.argv)>3 and sys.argv[3] else 'gemini-3.8-flash-tts'
N=json.load(open('narration2.json')); voice=sys.argv[4] if len(sys.argv)>4 else N.get('voices',{}).get('N','Puck')
content=[]; cur=None
for b in N['beats']:
    if not b['text'] or b.get('speaker','N')!='N': continue
    if cur and cur[0]==b['mood']: cur[1].append(b['text'])
    else: cur=[b['mood'],[b['text']]]; content.append(cur)
content=[{"type":"text","text":' '.join(t),"annotations":[{"type":"speech_metadata","style":N['moods'][m]}]} for m,t in content]
body={"model":model,"input":[{"type":"user_input","content":content}],"response_format":{"type":"audio"},"generation_config":{"speech_config":[{"voice":voice}]}}
url='https://generativelanguage.googleapis.com/v1beta/interactions?key='+urllib.parse.quote(key)
r=urllib.request.Request(url,data=json.dumps(body).encode(),headers={'x-goog-api-key':key,'Content-Type':'application/json'})
try: d=json.loads(urllib.request.urlopen(r,timeout=900).read())
except urllib.error.HTTPError as e: print('HTTP',e.code,e.read().decode()[:300]); sys.exit(1)
for s in d.get('steps',[]):
    if s.get('type')=='model_output':
        for c in s.get('content',[]):
            if c.get('type')=='audio': open(out,'wb').write(base64.b64decode(c['data'])); print('ok',out)
