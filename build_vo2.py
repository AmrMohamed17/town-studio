import json,sys,subprocess,numpy as np,soundfile as sf
TAG=sys.argv[1] if len(sys.argv)>1 else 'c'; TEMPO=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
N=json.load(open('narration2.json')); A=json.load(open(f'audio/align2_{TAG}.json'))
a,sr=sf.read(f'audio/narr2_{TAG}.wav'); a=a.astype(np.float64)
exp,T=A['exp'],A['T']
hop=int(sr*.005); n=len(a)//hop; env=np.sqrt(np.mean(a[:n*hop].reshape(n,hop)**2,1)+1e-12); thr=env.max()*10**((N.get('build') or {}).get('thr',-38)/20); loud=env>thr
if N.get('build') and A.get('source'):  # exact word times (forced alignment): a pause is the time between words, breaths included
    loud[:]=False
if N.get('build'):  # never treat a word (plus a margin) as silence, whatever the threshold
    for (w0,w1) in A['T']:
        loud[max(0,int((w0-(.04 if A.get('source') else .09))/.005)):min(len(loud),int((min(w1,w0+.45 if not A.get('source') else w1)+.02)/.005))]=True
def quiet_span(t0,t1):
    # largest silent run inside [t0,t1] (seconds) -> (s,e)
    i0,i1=int(t0/.005),int(t1/.005); best=None; j=i0
    while j<i1:
        if not loud[j]:
            k=j
            while k<i1 and not loud[k]: k+=1
            if best is None or k-j>best[1]-best[0]: best=(j,k)
            j=k
        else: j+=1
    return (best[0]*.005,best[1]*.005) if best else ((t0+t1)/2,(t0+t1)/2)
beats=[b for b in N['beats']]; idx={b['i']:[k for k,e in enumerate(exp) if e[1]==b['i']] for b in beats}
live=[b['i'] for b in beats if idx[b['i']]]
BC=N.get('build')  # episode 2 on: {"gap": default, "act_gap": at act changes, "holds": {beat: seconds}, "cap": max pause inside a beat, "thr": silence dB}
if BC:
    GAP={i:BC.get('gap',.13) for i in live}
    for a_,b_ in zip(beats,beats[1:]):
        if a_['sec']!=b_['sec']: GAP[a_['i']]=BC.get('act_gap',.24)
    if BC.get('natural'):  # keep the take's own pause after each beat, clamped to [min_gap, max_gap]
        for a_,b_ in zip(live,live[1:]):
            e=T[idx[a_][-1]][1]; s=T[idx[b_][0]][0]; q0,q1=quiet_span(min(e,s)-.12,max(e,s)+.05)
            lim=BC.get('act_gap',.45) if beats[a_]['sec']!=beats[b_]['sec'] else BC.get('max_gap',.6)
            GAP[a_]=min(lim,max(BC.get('min_gap',.15),q1-q0-.06))
    GAP.update({int(k):v for k,v in BC.get('holds',{}).items()}); CAP=BC.get('cap',.14)
else:
    GAP={i:.24 for i in live}
    GAP.update({43:.25,44:.42,46:.26,47:.24,48:.26,49:.38,1:.2,3:.4,5:.4,6:.38,12:.42,13:.3,14:.36,39:.5,32:1.0,16:.55,29:.6,42:.6,50:.5,25:.42,44:.5,45:.7,53:.95,46:.3,48:.3,49:.45,51:.26,52:.3,0:.26,55:.42,56:1.0,47:.28,43:.3,54:.3})
    CAP=.26
# cut points between consecutive live beats: middle silent run between last word end and next first word start
cuts=[]  # (beat, silence_start, silence_end)
for a_,b_ in zip(live,live[1:]):
    e=T[idx[a_][-1]][1]; s=T[idx[b_][0]][0]; qs,qe=quiet_span(min(e,s)-.12,max(e,s)+(.5 if s-e<.08 else .05)); cuts.append((a_,qs,qe))
# build segments: [start of speech of beat] .. [silence start before next]
pieces=[]; tmap=[]  # tmap: (src_start, src_end, out_start)
out=[]; t_out=0.0; fade=int(.025*sr)
first=T[idx[live[0]][0]][0]; src0=max(0,first-.01) if BC else max(0,quiet_span(max(0,first-.4),first)[1]-.03)
bounds=[(src0, None)]
seg_start=src0
for (bi,qs,qe),nb in zip(cuts,live[1:]):
    seg=(seg_start,qs+.03,bi); pieces.append(seg); seg_start=qe-.03
last=T[idx[live[-1]][-1]][1]; pieces.append((seg_start,quiet_span(last,min(len(a)/sr,last+.5))[0]+.05,live[-1]))
# sentence holds inside a beat: "beat:word" -> seconds of silence after that word (a dramatic beat before or after a key line)
WH={tuple(map(int,k.split(':'))):v for k,v in (BC.get('word_holds',{}) if BC else {}).items()}
if WH:
    sp=[]
    for (x0,x1,bi) in pieces:
        for (b_,w_),hv in sorted(WH.items()):
            if b_!=bi: continue
            k=idx[bi][w_]; e=T[k][1]; s_=T[k+1][0]; qs,qe=quiet_span(min(e,s_)-.05,max(e,s_)+.05)
            sp.append((x0,qs+.03,bi,hv)); x0=qe-.03
        sp.append((x0,x1,bi,None))
    pieces=sp
else: pieces=[p_+(None,) for p_ in pieces]
def cap_internal(x0,x1):
    # inside a beat: shorten silent runs longer than CAP
    i0,i1=int(x0/.005),int(x1/.005); parts=[]; cur=x0; j=i0
    while j<i1:
        if not loud[j]:
            k=j
            while k<i1 and not loud[k]: k+=1
            if (k-j)*.005>CAP+.02:
                s_,e_=j*.005,k*.005; keep=CAP; parts.append((cur,s_+keep/2)); cur=e_-keep/2
            j=k
        else: j+=1
    parts.append((cur,x1)); return parts
SLOW={int(k):v for k,v in BC.get('slow',{}).items()} if BC else {43:.85,39:.88}
import tempfile,os
def stretch(seg,f):
    d=tempfile.mkdtemp(); i=os.path.join(d,'i.wav'); o=os.path.join(d,'o.wav'); sf.write(i,seg,sr); subprocess.run(['ffmpeg','-y','-v','error','-i',i,'-af',f'atempo={f}',o],check=True); y,_=sf.read(o); return y
beat_out={}
for (x0,x1,bi,hv) in pieces:
    for (p0,p1) in cap_internal(x0,x1):
        seg=a[int(p0*sr):int(p1*sr)].copy()
        if bi in SLOW: seg=stretch(seg,SLOW[bi])
        if len(seg)>2*fade: seg[:fade]*=np.linspace(0,1,fade); seg[-fade:]*=np.linspace(1,0,fade)
        tmap.append((p0,p1,t_out,(len(seg)/sr)/(p1-p0))); out.append(seg); t_out+=len(seg)/sr
    g=hv if hv is not None else GAP.get(bi,.24); out.append(np.zeros(int(g*sr))); t_out+=g
def src2out(t):
    for (p0,p1,o,sc) in tmap:
        if p0-1e-6<=t<=p1+1e-6: return o+(t-p0)*sc
    # in a removed silence: snap to nearest piece boundary
    best=min(tmap,key=lambda m: min(abs(t-m[0]),abs(t-m[1]))); return best[2] if abs(t-best[0])<abs(t-best[1]) else best[2]+(best[1]-best[0])*best[3]
vo=np.concatenate(out); 
lead=0 if BC else .05; vo=np.concatenate([np.zeros(int(lead*sr)),vo])
sf.write('audio/vo2_raw.wav',vo,sr)
subprocess.run(['ffmpeg','-y','-v','error','-i','audio/vo2_raw.wav','-af',(f'atempo={TEMPO},' if TEMPO!=1 else '')+'aresample=48000','-ac','1','audio/vo.wav'],check=True)
total=len(sf.read('audio/vo.wav')[0])/48000+((BC.get('end_pad',.25)) if BC else .6)
conv=lambda t:(src2out(t)+lead)/TEMPO
res=[]
for b in beats:
    ks=idx[b['i']]
    if not ks: res.append({'i':b['i'],'sec':b['sec'],'text':'','words':[]}); continue
    words=[[exp[k][2],round(conv(T[k][0]),3),round(conv(T[k][1]),3)] for k in ks]
    res.append({'i':b['i'],'sec':b['sec'],'text':b['text'],'start':round(words[0][1]-.03,3),'end':round(words[-1][2]+.05,3),'words':words})
vv,_s=sf.read('audio/vo.wav'); hp_=_s//200; nn=len(vv)//hp_; ev=np.sqrt(np.mean(vv[:nn*hp_].reshape(nn,hp_)**2,1)+1e-12); lo=ev<ev.max()*10**(-36/20)
for b in res:
    for w in b.get('words',[]):
        k0,k1=int(w[1]*200),min(nn,int(w[2]*200)); j=k0; last=None
        while j<k1:
            if lo[j]:
                r=j
                while r<k1 and lo[r]: r+=1
                if (r-j)/200>.08: last=r
                j=r
            else: j+=1
        if last is not None and (k1-last)/200>.06: w[1]=round(last/200-.01,3)
    if b.get('words'): b['start']=round(b['words'][0][1]-.03,3)
for j in range(len(res)-1,-1,-1):
    if 'start' not in res[j]: nxt=res[j+1]['start'] if j+1<len(res) else total; res[j]['start']=res[j]['end']=nxt
json.dump({'fps':30,'duration':round(total,3),'beats':res},open('timeline.json','w'),indent=0)
nw=sum(len(b['words']) for b in res); print('total',round(total,2),'words',nw,'wps',round(nw/total,2))
D=total; q=[0]*4
for b in res:
    for w in b['words']: q[min(3,int(w[1]/D*4))]+=1
print('wps by quarter',[round(x/(D/4),2) for x in q]); print('key beats',[(b['i'],b.get('role'),b['start']) for b,r in zip(res,beats) if r.get('role') in ('inciting','question','twist','climax')][:12] if BC else [(i,res[i]['start']) for i in (17,30,43,45,50,54,56) if i<len(res)])
