import json,sys,base64,urllib.request
key=open(sys.argv[1]).read().strip()
parts=[{"text":"Two voice takes (A then B) of the same narration for a viral creepy 'In this town' story reel narrated by a teenage boy. For EACH: perceived age, energy, naturalness (1-10), clarity (1-10), does it sound like an engaging teen storyteller (1-10), any glitches/mispronunciations with timestamps. Then pick the better take for this genre in one line: WINNER: A or B."}]
for f in sys.argv[2:4]:
    parts.append({"inlineData":{"mimeType":"audio/mp3","data":base64.b64encode(open(f,'rb').read()).decode()}})
for model in ['gemini-3.8-flash','gemini-3.5-flash','gemini-3.6-flash','gemini-flash-latest']:
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',data=json.dumps({"contents":[{"parts":parts}]}).encode(),headers={'x-goog-api-key':key,'Content-Type':'application/json'})
    try:
        d=json.loads(urllib.request.urlopen(r,timeout=240).read()); print(model); print(''.join(p.get('text','') for p in d['candidates'][0]['content']['parts'])[:2200]); break
    except Exception as e: print(model,'ERR',str(e)[:80])
