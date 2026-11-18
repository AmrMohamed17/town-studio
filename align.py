import json,sys,re,difflib,subprocess,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
src=sys.argv[1]; tag=sys.argv[2]
N=json.load(open('narration.json')); a,sr=sf.read(src); a=a.astype(np.float32)
m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=4)
segs,_=m.transcribe(resample_poly(a,2,3).astype(np.float32),word_timestamps=True,vad_filter=False,beam_size=5,condition_on_previous_text=False)
norm=lambda w: re.sub(r"[^a-z0-9']",'',w.lower())
W=[(norm(w.word),w.start,w.end) for s in segs for w in s.words if norm(w.word)]
exp=[]
for bi,(sec,text) in enumerate(N['beats']):
    for w in text.split():
        if norm(w): exp.append((norm(w),bi,w))
sm=difflib.SequenceMatcher(a=[e[0] for e in exp],b=[w[0] for w in W],autojunk=False); match={}
for blk in sm.get_matching_blocks():
    for k in range(blk.size): match[blk.a+k]=blk.b+k
print('coverage',round(len(match)/len(exp),3),'raw dur',round(len(a)/sr,1))
# per-word times (interpolate missing)
T=[]
for i,e in enumerate(exp):
    T.append([W[match[i]][1],W[match[i]][2]] if i in match else None)
for i,t in enumerate(T):
    if t is None:
        p=next((T[j][1] for j in range(i-1,-1,-1) if T[j]),0); n=next((T[j][0] for j in range(i+1,len(T)) if T[j]),p+.3); T[i]=[p,max(p+.12,min(n,p+.4))]
json.dump({'exp':exp,'T':T,'sr':sr},open(f'audio/align_{tag}.json','w'))
