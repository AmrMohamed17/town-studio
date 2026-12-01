# Episode 3 mix on the episode 1 recipe (audio/mix.py via audio/mix_ep02c.py): same instruments, levels and ducking; cues for this story.
# usage: NOMUSIC=1 python audio/mix_ep03.py -> audio/mix_raw.wav ; then audio/norm.sh audio/mix_raw.wav public/ep03_mix.wav
import json,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt
SR=48000; TL=json.load(open('timeline.json')); D=TL['duration']; N=int(D*SR); B=[b['start'] for b in TL['beats']]+[D]
rs=np.random.RandomState(7)
import glob
from scipy.signal import resample_poly
def smp(pat):
    out=[]
    for f in sorted(glob.glob('audio/sfx/'+pat)):
        x,sr=sf.read(f); x=x.mean(1) if x.ndim>1 else x
        if sr!=SR: x=resample_poly(x,SR//1000*1,sr//1000*1) if sr%1000==0 else resample_poly(x,SR,sr)
        out.append(x.astype(np.float64))
    return out
FS_CON=smp('footstep_concrete_*.ogg'); FS_WOOD=smp('footstep_wood_*.ogg'); KNOCK=smp('impactWood_heavy_*.ogg'); KNOCK_M=smp('impactWood_medium_*.ogg'); CLOTH=smp('cloth*.ogg'); CREAK=smp('creak*.ogg'); PLATE=smp('impactPlate_light_*.ogg'); FLIP=smp('bookFlip*.ogg')
def env(n,a=.01,r=.3): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/r)
def lp(x,f): return sosfilt(butter(2,f/(SR/2),'low',output='sos'),x)
def hp(x,f): return sosfilt(butter(2,f/(SR/2),'high',output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
def place(buf,x,t,g=1.0,pan=0.0):
    i=int(t*SR)
    if i>=len(buf) or i<0: return
    x=x[:len(buf)-i]; buf[i:i+len(x),0]+=x*g*(1-max(0,pan)); buf[i:i+len(x),1]+=x*g*(1+min(0,pan))
ir_t=np.arange(int(2.6*SR))/SR; IR=np.stack([rs.randn(len(ir_t))*np.exp(-ir_t/.75),rs.randn(len(ir_t))*np.exp(-ir_t/.75)],1)*.02
def reverb(st,wet=.35): w=np.stack([fftconvolve(st[:,0],IR[:,0])[:len(st)],fftconvolve(st[:,1],IR[:,1])[:len(st)]],1); return st*(1-wet*.3)+w*wet
f=lambda n: 440*2**((n-69)/12)
def bell(n,dur=2.2,br=1.0):
    t=np.arange(int(dur*SR))/SR; fr=f(n); x=np.sin(2*np.pi*fr*t)+.45*br*np.sin(2*np.pi*fr*2.76*t)*np.exp(-t/.25)+.25*np.sin(2*np.pi*fr*5.4*t)*np.exp(-t/.1)+.3*np.sin(2*np.pi*fr*2*t)*np.exp(-t/.6)
    return x*env(len(t),.004,dur/3.2)
def pad(notes,dur,det=.004):
    t=np.arange(int(dur*SR))/SR; x=np.zeros(len(t))
    for n in notes:
        for d in (-det,0,det): x+=np.sin(2*np.pi*f(n)*(1+d)*t+rs.rand()*6)+.3*np.sin(2*np.pi*f(n)*2*(1+d)*t+rs.rand()*6)
    a=np.minimum(1,t/1.6)*np.minimum(1,(dur-t)/2.0); return lp(x,900)*a/len(notes)/3
music=np.zeros((N,2))
SH=json.load(open('episodes/ep03/shots.json')); BE=TL['beats']; wt=lambda b,w: BE[b]['words'][w][1]; t=np.arange(N)/SR
# ---- music: episode 1's music box track for acts A-B, then a warm CC0 piano for C-E; hard drop on the twist word ----
def load(f):
    x,sr=sf.read(f); x=x if x.ndim>1 else np.stack([x,x],1)
    if sr!=SR: x=np.stack([resample_poly(x[:,0],SR,sr),resample_poly(x[:,1],SR,sr)],1)
    return x
def fit(x,n):
    out=np.zeros((n,2)); i=0
    while i<n:
        m=min(len(x),n-i); out[i:i+m]+=x[:m]; i+=m-int(1.5*SR) if m==len(x) else m
    return out
m1=load('audio/music/echoes_of_the_past.wav'); m2=load('audio/music/emotional_piano_solo.ogg')
tX=B[10]; xf=int(2.0*SR)
A1=fit(m1,N); A2=np.zeros((N,2)); i0=int((tX-1.0)*SR); A2[i0:]=fit(m2,N-i0)
w1=np.clip((int((tX+1)*SR)-np.arange(N))/xf,0,1); w2=1-w1
music=A1*w1[:,None]+A2*w2[:,None]
music/=np.sqrt(np.mean(music**2))+1e-9; music*=10**(-13.8/20)
tw=wt(23,4); d=np.ones(N); j0=int((tw-.15)*SR); j1=int((tw+1.6)*SR); d[j0:j1]=.15; d[j1:j1+int(1.2*SR)]=np.linspace(.15,1,int(1.2*SR)); music*=d[:,None]
import os
if os.environ.get('NOMUSIC'): music[:]=0  # voice and sound effects only (user request 2026-12-01)
sfx=np.zeros((N,2))
def whoosh(dur=.45,f0=300,f1=2500): n=int(dur*SR); x=rs.randn(n); tt=np.arange(n)/SR; c=f0+(f1-f0)*np.sin(np.pi*tt/dur)**2; ph=np.cumsum(c)/SR; y=bp(x,200,5000)*(.5+.5*np.sin(2*np.pi*ph*.02)); return y*np.sin(np.pi*tt/dur)**2
def stretch(dur=.9,up=True): n=int(dur*SR); tt=np.arange(n)/SR; fr=np.linspace(70,140,n) if up else np.linspace(140,60,n); x=np.sin(2*np.pi*np.cumsum(fr)/SR)*(1+.5*np.sin(2*np.pi*23*tt)); cr=bp(rs.randn(n),800,2400)*(np.sin(2*np.pi*31*tt)>.7)*.25; return (x*.8+cr)*np.sin(np.pi*tt/dur)**1.5
def boom(dur=2.4,f0=70): n=int(dur*SR); tt=np.arange(n)/SR; fr=f0*np.exp(-tt*1.2)+28; return np.tanh(np.sin(2*np.pi*np.cumsum(fr)/SR)*2.2)*np.exp(-tt/.8)+lp(rs.randn(n),300)*np.exp(-tt/.12)*.6
def knock(): n=int(.5*SR); tt=np.arange(n)/SR; return (np.sin(2*np.pi*95*tt)*np.exp(-tt/.07)+np.sin(2*np.pi*210*tt)*np.exp(-tt/.03)*.6+bp(rs.randn(n),300,1800)*np.exp(-tt/.012)*.9)
def tick(): n=int(.08*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),2500,7000)*np.exp(-tt/.006)+np.sin(2*np.pi*1800*tt)*np.exp(-tt/.01)*.4
def heart(): n=int(.7*SR); tt=np.arange(n)/SR; a=np.sin(2*np.pi*52*tt)*np.exp(-tt/.07); b=np.zeros(n); k=int(.24*SR); b[k:]=np.sin(2*np.pi*46*tt[:n-k])*np.exp(-tt[:n-k]/.09)*.8; return lp(a+b,150)
def riser(dur=2.5): n=int(dur*SR); tt=np.arange(n)/SR; fr=200*2**(tt/dur*2.2); x=sum(np.sin(2*np.pi*np.cumsum(fr*m)/SR) for m in (1,1.06,1.5,2.01))/4+bp(rs.randn(n),1500,9000)*.3*(tt/dur); return x*(tt/dur)**2.2
def sting(dur=3.2): n=int(dur*SR); tt=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f(nn)*tt+rs.rand()*6) for nn in (74,75,80,81,86,87))/6; return x*np.exp(-tt/1.1)*np.minimum(1,tt/.005)
def bark(): n=int(.22*SR); tt=np.arange(n)/SR; fr=520*np.exp(-tt*5)+180; x=np.tanh(np.sin(2*np.pi*np.cumsum(fr)/SR)*3)+bp(rs.randn(n),500,2500)*.7; return bp(x,300,3000)*np.sin(np.pi*tt/.22)**.7
def glitch(dur=.14): n=int(dur*SR); x=rs.randn(n)*(rs.rand(n)>.5); return hp(x,2000)*np.repeat(rs.rand(14)>.4,n//14+1)[:n]
def chime(): a=bell(86,1.6,1.4); b=bell(93,1.6,1.4); k=int(.07*SR); a[k:]+=b[:len(a)-k]*.7; return a
def shrinkfx(dur=.55,g=1.0): return stretch(dur,False)*g  # episode 1's growth sound, falling: a body getting smaller
def poof(): a=whoosh(.35,900,3500); c=chime(); return np.concatenate([a,np.zeros(max(0,len(c)-len(a)))])[:len(c)]*.8+c*.25
def warmchord(): return sum(bell(n,3.2,.6) for n in (72,76,79,84))/3
# ---- cues on the words ----
def rewindfx(dur=1.0):  # tape rewind: a rising chirpy sweep with hiss (the undo)
    n=int(dur*SR); tt=np.arange(n)/SR; fr=500*2**(tt/dur*2.0); x=np.sin(2*np.pi*np.cumsum(fr)/SR)*(.5+.5*np.sin(2*np.pi*38*tt)); hs=bp(rs.randn(n),2000,8000)*.35
    return (x*.6+hs)*np.sin(np.pi*tt/dur)**.6
def beep(): n=int(.09*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*1760*tt)*np.exp(-tt/.04)
def click(): n=int(.05*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),1500,6000)*np.exp(-tt/.006)+np.sin(2*np.pi*900*tt)*np.exp(-tt/.012)*.5
def splash(): n=int(.9*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),300,4000)*np.exp(-tt/.22)*np.minimum(1,tt/.01)
def rumble(dur=3.0): n=int(dur*SR); tt=np.arange(n)/SR; return lp(rs.randn(n),140)*np.minimum(1,tt/.3)*np.exp(-tt/1.1)*3
def crack(): n=int(.6*SR); tt=np.arange(n)/SR; return hp(rs.randn(n),1200)*np.exp(-tt/.05)+lp(rs.randn(n),400)*np.exp(-tt/.25)
place(sfx,chime(),wt(0,8),.12,.2)
tP1=wt(1,2); place(sfx,lp(KNOCK_M[0],700),BE[1]['start']+.6,.4); place(sfx,click(),tP1,.6); place(sfx,rewindfx(1.3),tP1+.08,.35); place(sfx,bell(55,1.4,.4),wt(1,14),.14)
place(sfx,whoosh(1.1,100,700),BE[2]['start'],.3); tP2=wt(2,7)-.1; place(sfx,click(),tP2,.6); place(sfx,rewindfx(1.0),tP2+.06,.35)
for j in (0,.18): place(sfx,tick(),BE[3]['start']+.15+j,.5)
place(sfx,lp(KNOCK_M[1],700),BE[4]['start']+.1,.35)
place(sfx,chime(),wt(8,4),.12,-.2)
place(sfx,rumble(3.2),BE[10]['start']-.45,.5); place(sfx,crack(),BE[10]['start']-.45,.25)
place(sfx,CREAK[0],BE[11]['start']+.3,.45); place(sfx,CREAK[1],BE[12]['start'],.55); place(sfx,CREAK[2],BE[12]['start']+.7,.5)
tSt=wt(13,2)-.05; place(sfx,crack(),tSt,.5); place(sfx,rumble(2.6),tSt,.45)
place(sfx,KNOCK[0],BE[14]['start']+.8,.9); place(sfx,lp(KNOCK[1],500),BE[14]['start']+.85,.7)
for b_,w_ in [(15,4),(16,11),(16,12),(17,5),(18,5),(19,7),(20,11),(21,6),(22,7),(25,0)]: place(sfx,beep(),wt(b_,w_),.35)
place(sfx,CREAK[1],BE[17]['start']+.2,.6)
place(sfx,whoosh(.9,100,700),BE[22]['start']-.1,.3); tP22=wt(22,3)+.15; place(sfx,splash(),BE[22]['start']+.5,.45); place(sfx,click(),tP22,.5); place(sfx,rewindfx(.9),tP22+.06,.35)
cym=hp(rs.randn(int(2.2*SR)),3000)*np.exp(-np.arange(int(2.2*SR))/SR/.6); place(sfx,cym[::-1]*.5,tw-2.2,.3); place(sfx,riser(2.0),tw-2.0,.2); place(sfx,warmchord(),BE[23]['words'][-1][2]+.03,.5)
for b_ in (24,):
    for w_ in (0,4,11): place(sfx,whoosh(.35,300,2000),wt(b_,w_)-.1,.12)
tP25=wt(25,2); place(sfx,click(),tP25,.8); place(sfx,rewindfx(2.4),tP25+.06,.55); place(sfx,riser(1.6),tP25,.15)
place(sfx,rewindfx(1.6),BE[26]['start']+.3,.35)
place(sfx,CREAK[2],BE[27]['start']+.2,.5); tSt2=BE[28]['start']+.1; place(sfx,crack(),tSt2,.5); place(sfx,rumble(2.4),tSt2,.4)
place(sfx,CLOTH[0],BE[29]['start']+1.3,.6); place(sfx,CLOTH[1],BE[29]['start']+1.45,.5)
place(sfx,chime(),wt(30,5),.12,.2); place(sfx,warmchord(),BE[-1]['words'][-1][2]+.05,.45)
for x in SH[1:]:  # soft cut whooshes on some shot changes, as in episode 1
    if rs.rand()<.3 and abs(x['t0']-tw)>1.5: place(sfx,whoosh(.3,400,3000),x['t0']-.12,.07,rs.uniform(-.4,.4))
# ---- ambience beds by set (from the shot list) ----
amb=np.zeros((N,2))
def bed(path,n,off=0):
    x,_s=sf.read(path); x=x.mean(1) if x.ndim>1 else x
    y=np.resize(np.roll(x,-off),n); f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.2*SR)); return y*f
BIRDS='audio/sfx/oga_birds-isaiah658.wav'
kids,_k=sf.read('audio/sfx/playground.wav'); kids=kids.mean(1) if kids.ndim>1 else kids; kids=resample_poly(kids,SR,_k) if _k!=SR else kids
off=0
for i,x in enumerate(SH):
    t0=max(0,x['t0']); t1=SH[i+1]['t0'] if i+1<len(SH) else D; n=int((t1-t0)*SR)
    if n<=0: continue
    f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.2*SR))
    if x['mode']=='dusk':  # the storm: rain hiss and wind, no birds
        place(amb,bp(rs.randn(n),900,7000)*f*.05,t0,1.0); w2=lp(rs.randn(n),350)*(.6+.4*np.sin(2*np.pi*np.arange(n)/SR*.4)); place(amb,w2*f*.1,t0,1.0)
    elif x['mode']=='morning':  # the flashback: soft birds
        place(amb,bed(BIRDS,n,int(t0*SR))*f,t0,.18)
    else:
        place(amb,bed(BIRDS,n,int(t0*SR)),t0,.28); wind=lp(rs.randn(n),500)*.05; place(amb,wind,t0,1.0)
        seg=np.resize(np.roll(kids,-off),n); off=(off+n)%len(kids); place(amb,hp(seg,150)*f*.07,t0,1.0)
# the town laughing at Mr. Small (murmur under the laughing shots)
for a_,b_,g in [(BE[7]['start'],BE[8]['start'],.05),(wt(24,4)-.1,wt(24,11)-.1,.04)]:
    n=int((b_-a_)*SR); mur=bp(rs.randn(n),300,1400)*(.6+.4*np.sin(2*np.pi*np.cumsum(rs.uniform(2,5,n))/SR)); f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.2*SR)); place(amb,mur*f*g,a_,1.0)
# heartbeat through the countdown
HB,_h=sf.read('audio/sfx/oga_heartbeat_slow_0.wav'); HB=HB[int(.2*SR):int(1.15*SR)]; HB=HB*np.minimum(1,(len(HB)-np.arange(len(HB)))/(.05*SR))
for a,b_,g in [(B[15],B[20],.4),(B[20],tw-.3,.5)]:
    tt=a
    while tt<b_: place(sfx,HB,tt,g); tt+=1.0
# footsteps on walking shots (episode 1's CC0 samples)
def steps(a,b_,rate,g,FS,filt=None):
    tt=a+.08; k=0
    while tt<b_-.1:
        x=FS[k%len(FS)]; x=filt(x) if filt else x; place(amb,x,tt,g*rs.uniform(.8,1.1),(.25 if k%2 else -.25)); tt+=rate*rs.uniform(.92,1.08); k+=1
S_=lambda i: (SH[i]['t0'],SH[i+1]['t0'] if i+1<len(SH) else D)
heavy=lambda x: lp(x,900)*1.3; light=lambda x: hp(x,1500)*.8
for i,rate,g,FS,fl in [(0,.34,.35,FS_CON,None),(5,.45,.2,FS_CON,None),(6,.42,.2,FS_CON,None),(10,.45,.3,FS_CON,None),(18,.55,.35,FS_WOOD,None),(26,.2,.4,FS_CON,None),(37,.45,.25,FS_CON,None),(44,.55,.3,FS_WOOD,None),(46,.45,.3,FS_CON,None),(47,.36,.3,FS_CON,None)]:
    a,b_=S_(i); steps(a,b_,rate,g,FS,fl)
sfx+=amb
sfx=reverb(sfx,.22)
# voice
vo,sr=sf.read('audio/vo.wav'); vo=vo[:N] if len(vo)>=N else np.pad(vo,(0,N-len(vo))); vo=hp(vo,80); vo=vo+hp(vo,7500)*0.33
def follow(x,att,rel):
    hop=480; n=len(x)//hop; e=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)+1e-12) for i in range(n)]); y=np.zeros(n); a=np.exp(-hop/SR/att); r=np.exp(-hop/SR/rel); v=0
    for i in range(n): v=a*v+(1-a)*e[i] if e[i]>v else r*v+(1-r)*e[i]; y[i]=v
    return np.interp(np.arange(len(x)),np.arange(n)*hop,y)
ev=follow(vo,.01,.15); thr=.06; g=np.where(ev>thr,(thr/np.maximum(ev,1e-6))**(1-1/3),1.0); vo=vo*g; vo=vo/np.abs(vo).max()*.8
V=np.stack([vo,vo],1)
vf=follow(vo,.15,.4); duck=1-.5*np.clip(vf/.03,0,1)
gate=np.ones(N)
sduck=np.ones(N); _i=0; sduck[_i:]=1-.85*np.clip(vf[_i:]/.03,0,1); sfx=sfx*sduck[:,None]
out=V+music*(duck*gate)[:,None]*.2+sfx*(.42*np.clip(gate*1.2,0,1))[:,None]
# short fade at the very end, tiny fade-in at start
endi=int((D-.45)*SR); out[endi:]*=np.linspace(1,0,len(out)-endi)[:,None]**6; out[:int(.03*SR)]*=np.linspace(0,1,int(.03*SR))[:,None]
out/=max(1e-6,np.abs(out).max())/.96
sf.write('audio/mix_raw.wav',out.astype(np.float32),SR,subtype='FLOAT')
for name,x in (('music',music),('sfx',sfx)): print(name,'rms dB',round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1))
print('written',D)
