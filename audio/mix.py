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
# sections (beat indices): A 0-17 curious, B 17-30 uneasy, C 30-43 dread, D 43-51 cold, E 51-57 sinister
tA,tB,tC,tD,tE=B[0],B[17],B[30],B[43],B[51]
# drone throughout, deeper later
t=np.arange(N)/SR
dr=(np.sin(2*np.pi*36.7*t)+.5*np.sin(2*np.pi*73.4*t+np.sin(t*.4)))*(.5+.5*np.sin(2*np.pi*t/9))
lvl=np.interp(t,[0,tB,tC,B[35],B[45]-.3,B[45]+.2,tE,D-1.2,D-.5],[.05,.07,.14,.18,.02,.2,.16,.2,0]); music+= (lp(dr,160)*lvl)[:,None]
# pads: chord progression in D minor, 4 s each
prog=[[50,57,62,65],[48,55,60,64],[46,53,58,62],[45,52,57,61]]; dark=[[50,53,57,63],[49,53,56,62],[50,56,57,63],[44,51,56,62]]
k=0; tt=0.0
while tt<D-1:
    ch=(prog if tt<tB else dark)[k%4]; g=np.interp(tt,[0,tB,tC,B[45]-4,B[45]-.2,B[45]+.3,D-3,D],[.5,.55,.5,.7,.0,.75,.7,.2])
    p=pad(ch,5.6); place(music,p,tt,g*.5,-.2); place(music,np.roll(p,300),tt,g*.5,.2); tt+=4.0; k+=1
# music-box motif in act A/B (8th notes at 96 bpm), thinning out
step=60/96/2; motif=[74,None,77,74,81,None,77,None,72,None,76,72,79,None,76,None,70,None,74,70,77,None,74,None,69,None,73,69,76,None,81,None]
tt=.35; i=0; mb=np.zeros((N,2))
while tt<tC:
    n=motif[i%len(motif)]; keep=1.0 if tt<tB-2 else (.55 if tt<tC-6 else .25)
    if n is not None and rs.rand()<keep:
        if tt>tB and rs.rand()<.3: n-=1  # sour notes once things get uneasy
        place(mb,bell(n,1.8),tt,.11*(1 if tt<tB else .8),rs.uniform(-.5,.5))
    tt+=step; i+=1
# sparse low piano-ish bells in C/D/E
for tt in np.arange(tC,D-2,2.75):
    if abs(tt-B[45])<1.5: continue
    place(mb,bell(rs.choice([50,53,56,57,49])-12,3.4,.5),tt,.16,rs.uniform(-.3,.3))
    if rs.rand()<.5: place(mb,bell(rs.choice([74,75,81,80]),2.6,1.2),tt+1.4,.05,rs.uniform(-.6,.6))
music+=mb; music=reverb(music,.5)
# --- replace synthesized score with CC0 tracks: music-box track for acts A-B, creepy loop for C-E ---
def load(f):
    x,sr=sf.read(f); x=x if x.ndim>1 else np.stack([x,x],1)
    if sr!=SR: x=np.stack([resample_poly(x[:,0],SR,sr),resample_poly(x[:,1],SR,sr)],1)
    return x
def fit(x,n):
    out=np.zeros((n,2)); i=0
    while i<n:
        m=min(len(x),n-i); out[i:i+m]+=x[:m]; i+=m-int(1.5*SR) if m==len(x) else m
    return out
m1=load('audio/music/echoes_of_the_past.wav'); m2=load('audio/music/creepyloop-v2_0.ogg')
tX=B[30]; xf=int(2.0*SR)
A1=fit(m1,N); A2=np.zeros((N,2)); i0=int((tX-1.0)*SR); A2[i0:]=fit(m2,N-i0)
w1=np.clip((int((tX+1)*SR)-np.arange(N))/xf,0,1); w2=1-w1
music=A1*w1[:,None]+A2*w2[:,None]
music/=np.sqrt(np.mean(music**2))+1e-9; music*=10**(-13.8/20)
# hard music drop at the twist, then return
tw=B[45]; d=np.ones(N); j0=int((tw-.15)*SR); j1=int((tw+1.6)*SR); d[j0:j1]=.15; d[j1:j1+int(1.2*SR)]=np.linspace(.15,1,int(1.2*SR)); music*=d[:,None]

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
# shadow growth cues
place(sfx,stretch(1.0),B[0]+1.75,.5); place(sfx,stretch(.5),B[1],.3); place(sfx,stretch(.6),B[2]+.55,.35,-.3); place(sfx,stretch(.9),B[3]+.45,.6); place(sfx,boom(1.2,60),B[3]+.5,.25)
place(sfx,stretch(1.2),B[5]+.8,.35); place(sfx,boom(2.6,55),B[6]+.9,.5); place(sfx,whoosh(1.6,150,900),B[7],.3)
place(sfx,chime(),B[8]+.05,.12,.3); place(sfx,boom(1.6,60),B[12]+.9,.35); place(sfx,whoosh(.5),B[11],.25)
place(sfx,stretch(1.4,False),B[14]+.8,.45); place(sfx,boom(2.4,50),B[15],.5); place(sfx,stretch(1.0),B[16]+1.3,.45)
place(sfx,boom(1.4,65),B[18],.4); place(sfx,stretch(.8),B[23]+.2,.4); place(sfx,whoosh(.4),B[20],.2); place(sfx,whoosh(.4),(B[20]+B[21])/2,.2)
DOG,_d=sf.read('audio/sfx/oga_dog_barking_mono.wav'); place(sfx,DOG,B[29]+.1,.5,.35)
for j in range(6): place(sfx,tick(),B[30]+j*.5,.5)
place(sfx,boom(.8,90),B[30]+(B[31]-B[30])*.62,.3)
d32=B[33]-B[32]
_ke=TL['beats'][32]['words'][-1][2]
for j,s_ in enumerate((.08,.36,.64)): place(sfx,KNOCK[j%len(KNOCK)],_ke+s_,1.6); place(sfx,lp(KNOCK[j%len(KNOCK)],400),_ke+s_,1.2)
place(sfx,KNOCK_M[0],B[31]+.55,.9); place(sfx,KNOCK_M[1],B[31]+.85,.9)
place(sfx,tick(),B[34]+.9,.9); place(sfx,riser(1.6),B[35]-1.5,.22); place(sfx,boom(2.6,58),B[35]+.05,.6)
for j,fr in enumerate((.0,.33,.66)): place(sfx,boom(.6,110),B[36]+(B[37]-B[36])*fr,.35)
place(sfx,whoosh(.9,100,600),B[37],.3); place(sfx,boom(1.6,60),B[41],.45); place(sfx,boom(2.0,50),B[42]+.1,.4)
cym=hp(rs.randn(int(2.2*SR)),3000)*np.exp(-np.arange(int(2.2*SR))/SR/.6); place(sfx,cym[::-1]*.5,TL['beats'][45]['words'][0][1]-2.2,.45); place(sfx,riser(2.0),TL['beats'][45]['words'][0][1]-2.0,.3); T45=TL['beats'][45]['words'][-1][2]+.02; _bm=boom(.6,48); _bm[int(.25*SR):]*=np.linspace(1,0,len(_bm)-int(.25*SR)); place(sfx,_bm,T45,1.1); place(sfx,sting(3.4),T45,.45)
place(sfx,glitch(.2),B[48]+.5,.15); place(sfx,boom(1.6,55),B[50]+.6,.4)
tt=B[51]
HB,_h=sf.read('audio/sfx/oga_heartbeat_slow_0.wav'); HB=HB[int(.2*SR):int(1.15*SR)]
while tt<B[56]+2.2: place(sfx,HB*np.minimum(1,(len(HB)-np.arange(len(HB)))/(.05*SR)),tt,.55 if tt<B[55] else .75); tt+=1.0 if tt<B[54] else .8
d53=B[54]-B[53]
_we=TL['beats'][53]['words'][-1][2]
for fr in (.12,.3): place(sfx,glitch(.16),_we+fr,.3)
place(sfx,whoosh(.8,100,700),B[54],.35); place(sfx,stretch(1.5),B[55]+.1,.55); place(sfx,riser(2.6),D-.5-2.6,.55); place(sfx,sting(.5),D-.5,.3)
for i in range(1,len(B)-1):  # soft cut whooshes on some shot changes
    if i%3==0 and i not in (45,46,52,53,54,56): place(sfx,whoosh(.3,400,3000),B[i]-.12,.07,rs.uniform(-.4,.4))
# ambience beds by location
amb=np.zeros((N,2))
def chirp():
    n=int(.09*SR); tt=np.arange(n)/SR; fr=np.linspace(rs.uniform(3200,4200),rs.uniform(4800,6200),n); return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*tt/.09)
def cricket():
    n=int(.35*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*4300*tt)*(np.sin(2*np.pi*28*tt)>0)*np.sin(np.pi*tt/.35)
def step():
    n=int(.12*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),120,1600)*np.exp(-tt/.025)+np.sin(2*np.pi*80*tt)*np.exp(-tt/.03)*.5
def rng_beats(a,b): return B[a],B[b]
def bed(path,n,off=0):
    x,_s=sf.read(path); x=x.mean(1) if x.ndim>1 else x
    y=np.resize(np.roll(x,-off),n); f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.2*SR)); return y*f
BIRDS='audio/sfx/oga_birds-isaiah658.wav'; CRICK='audio/sfx/oga_crickets_1.wav'
DAY=[(0,4),(6,22),(28,30),(50,51)]; NIGHT=[(21,22),(47,49),(51,54)]; ROOM=[(4,6),(22,28),(30,35),(41,42),(43,46),(49,50)]
for a,b in DAY:
    t0,t1=rng_beats(a,b); tt=t0
    while tt<t1-.3:
        tt=t1
    if t1-t0>.1: place(amb,bed(BIRDS,int((t1-t0)*SR),int(t0*SR)),t0,.28)
    n=int((t1-t0)*SR); wind=lp(rs.randn(n),500)*.05; place(amb,np.stack([wind,wind],1)[:,0],t0,1.0)
kids,_k=sf.read('audio/sfx/playground.wav'); kids=kids.mean(1) if kids.ndim>1 else kids; kids=resample_poly(kids,SR,_k) if _k!=SR else kids
off=0
for a,b in DAY:
    t0,t1=rng_beats(a,b); n=int((t1-t0)*SR)
    if n<=0: continue
    seg=kids[off:off+n] if off+n<len(kids) else np.resize(kids,n); off=(off+n)%max(1,len(kids)-n-1)
    f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.25*SR)); place(amb,hp(seg,150)*f*.08,t0,1.0)
for a,b in NIGHT:
    t0,t1=rng_beats(a,b); tt=t0
    if t1-t0>.1: place(amb,bed(CRICK,int((t1-t0)*SR),int(t0*SR)),t0,.3)
for a,b in ROOM:
    t0,t1=rng_beats(a,b); n=int((t1-t0)*SR); tone=lp(rs.randn(n),220)*.03; place(amb,tone,t0,1.0)
# footsteps on walking shots (CC0 samples)
for a,b,rate,g,FS in [(0,1,.34,.35,FS_CON),(14,15,.42,.45,FS_CON),(47,48,.4,.55,FS_CON),(50,51,.36,.28,FS_CON),(28,29,.3,.3,FS_CON),(12,13,.33,.3,FS_CON)]:
    t0,t1=rng_beats(a,b); tt=t0+.08; k=0
    while tt<t1-.1: place(amb,FS[k%len(FS)],tt,g*rs.uniform(.8,1.1),(.25 if k%2 else -.25)); tt+=rate*rs.uniform(.92,1.08); k+=1
# room foley
place(amb,CREAK[0],B[31]+.1,.5); place(amb,CREAK[1],B[34]+.2,.55); place(amb,CLOTH[0],B[34]+.4,.6); place(amb,CLOTH[1],B[49]+(B[50]-B[49])*.5,.7); place(amb,CLOTH[2],B[49]+(B[50]-B[49])*.55,.5)
place(amb,PLATE[0],B[49]+.3,.35); place(amb,PLATE[2],B[49]+.75,.3); place(amb,FLIP[0],B[25]+.2,.3); place(amb,CREAK[2],B[41]+.05,.55); place(amb,CLOTH[3],B[41]+.1,.6)
# classroom murmur
for a,b in [(4,6),(24,28)]:
    t0,t1=rng_beats(a,b); n=int((t1-t0)*SR); mur=bp(rs.randn(n),250,1100)*(.6+.4*np.sin(2*np.pi*np.cumsum(rs.uniform(1.5,4,n))/SR)); place(amb,mur*.05,t0,1.0)
sfx+=amb
sfx=reverb(sfx,.22)
# voice
vo,sr=sf.read('audio/vo.wav'); vo=vo[:N] if len(vo)>=N else np.pad(vo,(0,N-len(vo))); vo=hp(vo,80); vo=vo+hp(vo,7500)*0.33
def follow(x,att,rel):
    hop=480; n=len(x)//hop; e=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)+1e-12) for i in range(n)]); y=np.zeros(n); a=np.exp(-hop/SR/att); r=np.exp(-hop/SR/rel); v=0
    for i in range(n): v=a*v+(1-a)*e[i] if e[i]>v else r*v+(1-r)*e[i]; y[i]=v
    return np.interp(np.arange(len(x)),np.arange(n)*hop,y)
ev=follow(vo,.01,.15); thr=.06; g=np.where(ev>thr,(thr/np.maximum(ev,1e-6))**(1-1/3),1.0); vo=vo*g; vo=vo/np.abs(vo).max()*.8
# whisper section gets a touch of reverb
V=np.stack([vo,vo],1); wr=reverb(V,.5); m=np.interp(t,[B[40]-.1,B[40],B[43]-.1,B[43]+.1],[0,1,1,0])[:,None]; V=V*(1-m*.35)+wr*m*.5
vf=follow(vo,.15,.4); duck=1-.5*np.clip(vf/.03,0,1)
# near silence before 'Now look at the floor'
gate=np.ones(N); i0=int((B[54]-.7)*SR); i1=int(B[54]*SR); gate[i0:i1]=np.linspace(1,.01,i1-i0)**.5*0+.01; gate[i0-int(.15*SR):i0]=np.linspace(1,.01,int(.15*SR)); gate[i1:i1+int(.6*SR)]=np.linspace(.01,1,int(.6*SR))
sduck=np.ones(N); _i=0; sduck[_i:]=1-.85*np.clip(vf[_i:]/.03,0,1); sfx=sfx*sduck[:,None]
out=V+music*(duck*gate)[:,None]*.2+sfx*(.42*np.clip(gate*1.2,0,1))[:,None]
# hard cut to silence at the very end, tiny fade-in at start
endi=int((D-.45)*SR); out[endi:]*=np.linspace(1,0,len(out)-endi)[:,None]**6; out[:int(.03*SR)]*=np.linspace(0,1,int(.03*SR))[:,None]
out/=max(1e-6,np.abs(out).max())/.96
sf.write('audio/mix_raw.wav',out.astype(np.float32),SR,subtype='FLOAT')
for name,x in (('music',music),('sfx',sfx)): print(name,'rms dB',round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1))
print('written',D)
