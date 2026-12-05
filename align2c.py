import json,sys,re,difflib,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
src=sys.argv[1]; tag=sys.argv[2]
N=json.load(open('narration2.json')); a,sr=sf.read(src); a=a.astype(np.float32)
m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=4)
a16=resample_poly(a,16000,sr).astype(np.float32)
class _W:  # chunked: 20 s windows, words kept from each window's own 2-18 s core (long takes made Whisper skip whole segments)
    def __init__(s,w,o): s.word,s.start,s.end=w.word,w.start+o,w.end+o
class _S: words=[]
_ws=[]
for c0 in np.arange(0,len(a16)/16000,16.0):
    o=max(0,c0-2); sg,_=m.transcribe(a16[int(o*16000):int((o+20)*16000)],word_timestamps=True,vad_filter=False,beam_size=5,condition_on_previous_text=False)
    for x in sg:
        for w in x.words:
            mid=(w.start+w.end)/2+o
            if (c0==0 or mid>=c0) and mid<c0+16: _ws.append(_W(w,o))
_s=_S(); _s.words=_ws; segs=[_s]
norm=lambda w: re.sub(r"[^a-z0-9']",'',w.lower())
ONES='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); TENS='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def spell(n):  # digits from Whisper -> words as written in the script (hyphens removed by norm)
    if n<20: return ONES[n]
    if n<100: return TENS[n//10]+(ONES[n%10] if n%10 else '')
    if n<1000: return ONES[n//100]+'hundred'+(spell(n%100) if n%100 else '')
    return spell(n//1000)+'thousand'+(spell(n%1000) if n%1000 else '')
def normw(w):
    x=norm(w); d=re.sub(r'[^0-9]','',x)
    return spell(int(d))+re.sub(r'[0-9]','',x) if d and len(d)<7 else x
W=[(normw(w.word),w.start,w.end) for s in segs for w in s.words if norm(w.word)]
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
