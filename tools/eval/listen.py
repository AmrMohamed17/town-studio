# Usage: python3 -I listen.py <gemini_keyfile> <clip1.mp3> [<clip2.mp3>]   (env LISTEN_PROMPT replaces the default review prompt)
# AI listening review of narration and mix. Use 20-30 s mono 48 kbps clips (the API often drops longer uploads).
# The models are frequently overloaded (503); it retries 3 rounds and then gives up.
import json,sys,base64,urllib.request,time
key=open(sys.argv[1]).read().strip(); files=sys.argv[2:]
import os
parts=[{"text":os.environ.get("LISTEN_PROMPT") or "These are excerpts of the full audio mix of a viral-style creepy 'In this town...' story reel: one teen narrator, music, foley and stingers. Listen as a strict short-form video editor. Rate 1-10 and justify briefly with timestamps: (1) narrator naturalness and emotion (robotic? glitches, odd pauses, rushed or dragging lines, mispronunciations), (2) voice clarity over music/SFX, (3) music fit and level, (4) SFX quality and timing, (5) overall mix vs top viral reels. Then list the 5 most important concrete fixes."}]
for f in files: parts.append({"inlineData":{"mimeType":"audio/mp3","data":base64.b64encode(open(f,'rb').read()).decode()}})
for attempt in range(3):
    for model in ['gemini-3.8-flash','gemini-3.7-flash','gemini-3.6-flash','gemini-3.5-flash']:
        try:
            r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',data=json.dumps({"contents":[{"parts":parts}]}).encode(),headers={'x-goog-api-key':key,'Content-Type':'application/json'})
            d=json.loads(urllib.request.urlopen(r,timeout=300).read()); print(model); print(''.join(p.get('text','') for p in d['candidates'][0]['content']['parts'])); sys.exit(0)
        except Exception as e: print(model,'ERR',str(e)[:90])
    time.sleep(30)
sys.exit(1)
