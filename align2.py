import json,sys,re,difflib,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
src=sys.argv[1]; tag=sys.argv[2]
N=json.load(open('narration2.json')); a,sr=sf.read(src); a=a.astype(np.float32)
m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=4)
segs,_=m.transcribe(resample_poly(a,16000,sr).astype(np.float32),word_timestamps=True,vad_filter=False,beam_size=5,condition_on_previous_text=False)
norm=lambda w: re.sub(r"[^a-z0-9']",'',w.lower())
W=[(norm(w.word),w.start,w.end) for s in segs for w in s.words if norm(w.word)]
exp=[]
for b in N['beats']:
    for w in re.sub(r'<[^>]*>','',b['text']).split():
        if norm(w): exp.append((norm(w),b['i'],w))
sm=difflib.SequenceMatcher(a=[e[0] for e in exp],b=[w[0] for w in W],autojunk=False); match={}
for blk in sm.get_matching_blocks():
    for k in range(blk.size): match[blk.a+k]=blk.b+k
T=[]
for i,e in enumerate(exp): T.append([W[match[i]][1],W[match[i]][2]] if i in match else None)
for i,t in enumerate(T):
    if t is None:
        p=next((T[j][1] for j in range(i-1,-1,-1) if T[j]),0); n=next((T[j][0] for j in range(i+1,len(T)) if T[j]),p+.3); T[i]=[p,max(p+.12,min(n,p+.4))]
json.dump({'exp':exp,'T':T,'sr':sr},open(f'audio/align2_{tag}.json','w'))
# stats
hop=int(sr*.01); n=len(a)//hop; env=np.sqrt(np.mean(a[:n*hop].reshape(n,hop)**2,1)); thr=env.max()*10**(-35/20)
sil=np.mean(env<thr)
secs={}
for i,e in enumerate(exp):
    b=N['beats'][e[1]]; secs.setdefault(b['sec'],[]).append(T[i])
syl=lambda w: max(1,len(re.findall(r'[aeiouy]+',w.lower())))
out=[]
for s,ts in secs.items():
    ws=[e[2] for e in exp if N['beats'][e[1]]['sec']==s]; dur=ts[-1][1]-ts[0][0]; spk=sum(t[1]-t[0] for t in ts)
    out.append(f"{s}: {len(ws)/dur:.2f} w/s, {sum(syl(w) for w in ws)/spk:.2f} syl/s-of-speech")
print(tag,'coverage',round(len(match)/len(exp),3),'dur',round(len(a)/sr,1),'silent',round(sil,2),' | '.join(out))
