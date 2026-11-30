# Usage: python3 -I analyze_video.py <gemini_keyfile> <video.mp4> <out.md> <prompt.txt>
# Uploads the video to the Gemini Files API and asks the prompt; falls back across models when one is overloaded.
import json,sys,time,os,urllib.request
key=open(sys.argv[1]).read().strip(); path=sys.argv[2]; out=sys.argv[3]
B='https://generativelanguage.googleapis.com'
def req(url,data=None,headers=None,method=None):
    h={'x-goog-api-key':key}; h.update(headers or {})
    r=urllib.request.Request(url,data=data,headers=h,method=method)
    try:
        with urllib.request.urlopen(r,timeout=300) as f: return f.status,dict(f.headers),f.read()
    except urllib.error.HTTPError as e: return e.code,dict(e.headers),e.read()
size=os.path.getsize(path)
s,h,b=req(B+'/upload/v1beta/files',data=json.dumps({'file':{'display_name':os.path.basename(path)}}).encode(),headers={'X-Goog-Upload-Protocol':'resumable','X-Goog-Upload-Command':'start','X-Goog-Upload-Header-Content-Length':str(size),'X-Goog-Upload-Header-Content-Type':'video/mp4','Content-Type':'application/json'})
u=h.get('X-Goog-Upload-URL') or h.get('x-goog-upload-url')
if not u: print('upload start failed',s,b[:300]); sys.exit(1)
s,h,b=req(u,data=open(path,'rb').read(),headers={'Content-Length':str(size),'X-Goog-Upload-Offset':'0','X-Goog-Upload-Command':'upload, finalize'})
f=json.loads(b)['file']
while f.get('state')=='PROCESSING':
    time.sleep(4); s,h,b=req(B+'/v1beta/'+f['name']); f=json.loads(b)
prompt=open(sys.argv[4]).read()
body={'contents':[{'parts':[{'fileData':{'mimeType':'video/mp4','fileUri':f['uri']}},{'text':prompt}]}]}
for model in ['gemini-3.8-flash','gemini-3.7-flash','gemini-3.6-flash','gemini-3.5-flash']:
    s,h,b=req(B+f'/v1beta/models/{model}:generateContent',data=json.dumps(body).encode(),headers={'Content-Type':'application/json'})
    d=json.loads(b)
    if 'error' in d: print(model,'ERR',d['error']['message'][:200]); continue
    t=''.join(p.get('text','') for p in d['candidates'][0]['content']['parts'])
    open(out,'w').write(t); print(model,'ok',len(t)); break
