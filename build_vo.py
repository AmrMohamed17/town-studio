import json,subprocess,os,numpy as np,soundfile as sf
N=json.load(open('narration.json')); A=json.load(open('audio/align_puck.json')); a,sr=sf.read('audio/narr_puck.wav'); a=a.astype(np.float32)
exp,T=A['exp'],A['T']
hop=int(sr*0.005); n=len(a)//hop; env=np.sqrt(np.mean(a[:n*hop].reshape(n,hop)**2,axis=1)+1e-12); thr=max(0.004,np.percentile(env,95)*0.03)
def snap(t,d,maxd):
    i=int(t/0.005)
    for k in range(int(maxd/0.005)):
        j=i+d*k
        if j<0 or j>=n: break
        if env[j]<thr: return j*0.005
    return t+d*maxd*0.5
TEMPO={'A':1.15,'B':1.13,'C':1.3,'D':1.38,'E':1.4}
DROP={7,8,9,10,11,15}
GAP={}  # gap AFTER beat index (seconds, in output time)
for i in range(len(N['beats'])): GAP[i]=0.10
for i,g in {0:.32,1:.1,7:.25,10:.3,11:.2,12:.4,15:.45,16:.5,17:.2,18:.2,19:.45,21:.3,23:.4,27:.45,29:.55,31:.35,32:.7,33:.4,34:.5,35:.4,36:.3,37:.35,38:.45,39:.35,40:.4,41:.5,42:.9,43:.4,44:.45,45:.8,46:.3,47:.5,50:.8,51:.3,53:.5,54:.6,55:.9,56:1.6}.items(): GAP[i]=g*0.72
LV=[]; OUTBI=[]
os.makedirs('audio/seg',exist_ok=True); out=[]; t=0.05; beats=[]; prev_end=0
for i in range(30,57): GAP[i]*=0.32
GAP[45]=0.5; GAP[53]=0.75; GAP[56]=1.0; GAP[44]=0.12; GAP[42]=0.3; GAP[50]=0.14
for i in (46,47,48,49,51,52): GAP[i]*=0.5
for i in range(0,17): GAP[i]*=0.8
for bi,(sec,text) in enumerate(N['beats']):
    idx=[i for i,e in enumerate(exp) if e[1]==bi]
    if bi==52: idx=idx[:5]; text="You've been listening to me."
    if bi in DROP:
        prev_end=snap(T[idx[-1]][1],+1,0.35)+0.03; beats.append({'i':bi,'sec':sec,'text':'','start':round(t,3),'end':round(t,3),'words':[]}); continue
    t0=max(prev_end, snap(T[idx[0]][0],-1,0.25)-0.02); t1=snap(T[idx[-1]][1],+1,0.35)+0.03
    if bi==52: t1=T[idx[-1]][1]+0.02
    nxt=[i for i,e in enumerate(exp) if e[1]==bi+1] if bi!=51 else []
    if nxt: t1=min(t1, T[nxt[0]][0]-0.01)
    prev_end=t1
    seg=a[int(t0*sr):int(t1*sr)].copy(); f=int(0.008*sr); seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f)
    p=f'audio/seg/{bi:02d}.wav'; sf.write(p,seg,sr); q=f'audio/seg/{bi:02d}t.wav'; tp={13:1.0}.get(bi,TEMPO[sec])
    subprocess.run(['ffmpeg','-y','-v','error','-i',p,'-af',f'atempo={tp},aresample=48000','-ac','1',q],check=True)
    s2,_=sf.read(q); dur=len(s2)/48000
    from scipy.signal import butter as _bt, sosfilt as _sf; _b=_sf(_bt(4,[1000/24000,4000/24000],'band',output='sos'),s2)
    _h=480; _n=len(_b)//_h; _e=np.sqrt(np.mean(_b[:_n*_h].reshape(_n,_h)**2,1)+1e-12) if _n else np.array([1e-3]); _act=_e[_e>_e.max()*.25]; LV.append((bi,float(np.sqrt(np.mean(_act**2))) if len(_act) else 1e-3))
    words=[[exp[i][2], round(t+(T[i][0]-t0)/tp,3), round(t+(T[i][1]-t0)/tp,3)] for i in idx]
    for k in range(len(words)-1): words[k][2]=max(words[k][2],min(words[k+1][1],words[k][2]+.25))
    beats.append({'i':bi,'sec':sec,'text':text,'start':round(t,3),'end':round(t+dur,3),'words':words})
    out.append((t,s2)); OUTBI.append(bi); t+=dur+GAP[bi]
med=float(np.median([v for _,v in LV]))
LVd=dict(LV)
for j,(st,s2) in enumerate(out):
    bi=OUTBI[j]; g=med/LVd[bi]; g=min(max(g,10**(-3/20)),10**(12/20)) if g>1 else max(g,10**(-6/20))
    out[j]=(st,s2*g)
total=t+0.6; mix=np.zeros(int(total*48000)+48000,dtype=np.float32)
for st,s2 in out: i=int(st*48000); mix[i:i+len(s2)]+=s2
mix=mix[:int(total*48000)]; mix/=max(1e-6,np.abs(mix).max())/0.9
sf.write('audio/vo.wav',mix,48000)
json.dump({'fps':30,'duration':round(total,3),'beats':beats},open('timeline.json','w'),indent=0)
nw=sum(len(b['words']) for b in beats); print('total',round(total,2),'s  words',nw,'wps',round(nw/total,2))
for b in beats[:5]+beats[-3:]: print(b['i'],b['start'],b['end'],b['text'][:50])
