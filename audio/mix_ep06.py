# Episode 6 "The Silent Call" mix: episode 4's voice chain, levels and ducking (audio/mix_ep04.py); no music (the user's rule).
# Effects (the user, 2026-12-07: "whooshes and heartbeat or whatever"): a boom on the hook, a whoosh and a hit before each suspect's name,
# the police phone ringing and the dead line, a siren, the fire and the clock in the study, rain at the station, water at the harbour,
# a heartbeat under "Only one of them is lying" and through the 3 s pause, a riser into the answer, a boom after "One day early".
# usage: .venv/bin/python audio/mix_ep06.py -> audio/mix_raw.wav ; then bash audio/norm.sh audio/mix_raw.wav public/ep06_mix.wav
import json,glob,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt,resample_poly
SR=48000; TL=json.load(open('src/episodes/ep06/timeline.json')); D=TL['duration']; N=int(D*SR); BE=TL['beats']
SH=json.load(open('episodes/ep06/shots.json')); rs=np.random.RandomState(6)
wt=lambda b,w: BE[b]['words'][w][1]; we=lambda b,w: BE[b]['words'][w][2]; bs=lambda b: BE[b]['start']; be=lambda b: BE[b]['end']
def smp(pat):
    out=[]
    for f in sorted(glob.glob('audio/sfx/'+pat)):
        x,sr=sf.read(f); x=x.mean(1) if x.ndim>1 else x
        out.append((resample_poly(x,SR,sr) if sr!=SR else x).astype(np.float64))
    return out
FS_WOOD=smp('footstep_wood_*.ogg'); DOOR=smp('doorClose_*.ogg'); FLIP=smp('bookFlip*.ogg'); CREAK=smp('creak*.ogg'); FS_CON=smp('footstep_concrete_*.ogg'); KNOCK=smp('impactWood_heavy_*.ogg'); CLOTH=smp('cloth*.ogg'); PLATE=smp('impactPlate_light_*.ogg')
def lp(x,f): return sosfilt(butter(2,f/(SR/2),'low',output='sos'),x)
def hp(x,f): return sosfilt(butter(2,f/(SR/2),'high',output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
def place(buf,x,t,g=1.0,pan=0.0):
    i=int(t*SR)
    if i>=len(buf) or i<0: return
    x=x[:len(buf)-i]; buf[i:i+len(x),0]+=x*g*(1-max(0,pan)); buf[i:i+len(x),1]+=x*g*(1+min(0,pan))
ir_t=np.arange(int(2.6*SR))/SR; IR=np.stack([rs.randn(len(ir_t))*np.exp(-ir_t/.75),rs.randn(len(ir_t))*np.exp(-ir_t/.75)],1)*.02
def reverb(st,wet=.35): w=np.stack([fftconvolve(st[:,0],IR[:,0])[:len(st)],fftconvolve(st[:,1],IR[:,1])[:len(st)]],1); return st*(1-wet*.3)+w*wet
def whoosh(dur=.45): n=int(dur*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),200,5000)*np.sin(np.pi*tt/dur)**2
def riser(dur=1.2): n=int(dur*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),800,6000)*(tt/dur)**2
def boom(dur=2.2,f0=55):   # a deep cinematic hit: a falling sine and a soft noise thump (kept lean: high-passed at 35 Hz)
    n=int(dur*SR); tt=np.arange(n)/SR; fr=f0*(1+.8*np.exp(-tt/.08)); x=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-tt/.7)+lp(rs.randn(n),300)*np.exp(-tt/.05)*.6
    return hp(x,35)*np.minimum(1,tt/.004)
def hit():
    n=int(.6*SR); tt=np.arange(n)/SR; k=np.zeros(n); s_=KNOCK[rs.randint(len(KNOCK))][:n]; k[:len(s_)]=s_
    return lp(k,900)*1.1+np.sin(2*np.pi*70*tt)*np.exp(-tt/.15)
def tick(): n=int(.06*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),2000,6000)*np.exp(-tt/.005)+np.sin(2*np.pi*1500*tt)*np.exp(-tt/.01)*.3
def ring(dur): n=int(dur*SR); tt=np.arange(n)/SR; g=((tt%2.0)<.9)*(np.sin(2*np.pi*20*tt)>0); return (np.sin(2*np.pi*1100*tt)+np.sin(2*np.pi*1300*tt))*g*.25
def busy(dur): n=int(dur*SR); tt=np.arange(n)/SR; g=((tt%.5)<.25).astype(float); return (np.sin(2*np.pi*480*tt)+np.sin(2*np.pi*620*tt))*g*.2
def static(dur): n=int(dur*SR); return bp(rs.randn(n),1500,4500)*(.6+.4*np.sin(2*np.pi*7*np.arange(n)/SR))*.25
def siren(dur):
    n=int(dur*SR); tt=np.arange(n)/SR; fr=np.where(np.sin(2*np.pi*tt/1.0)>0,700,940); x=np.sign(np.sin(2*np.pi*np.cumsum(fr)/SR)); return bp(x,500,2500)*.5*np.minimum(1,tt/.3)*np.minimum(1,(dur-tt)/.3)
def crackle(n,dens=50):
    x=lp(rs.randn(n),500)*.25; k=rs.rand(n)<dens/SR; imp=np.zeros(n); imp[k]=rs.uniform(-1,1,k.sum()); return x+bp(np.convolve(imp,np.exp(-np.arange(200)/25),'same'),900,6000)*1.4
def rain(n): return bp(rs.randn(n),1200,9000)*.35+lp(rs.randn(n),600)*.15
def water(n): tt=np.arange(n)/SR; return lp(rs.randn(n),700)*(.5+.5*np.sin(2*np.pi*.35*tt)**2)*.6
sfx=np.zeros((N,2)); amb=np.zeros((N,2))
# ---- hook ----
place(sfx,whoosh(.6),wt(0,8)-.55,.35)                           # into "or the killer"
place(sfx,boom(),be(0)+.02,.9); place(sfx,hit(),be(0)+.02,.25)   # after "killer."
# ---- Doyle, the notebook ----
place(sfx,CLOTH[0],wt(1,23)+.1,.35) if CLOTH else None
# ---- the call ----
place(sfx,ring(1.6),bs(2)-.25,.35)                                # the police phone rings
place(sfx,static(be(3)-bs(3)+.3),bs(3)-.15,.35)                   # the line under the whisper
place(sfx,busy(1.6),be(3)+.1,.3)                                  # the line goes dead
place(sfx,siren(2.4),wt(4,4)-.1,.18,-.3)
place(sfx,boom(1.8,60),we(4,9)+.04,.55)                           # "found Doyle dead."
# ---- the suspects: a whoosh into each name, a hit on it ----
for b in (5,8,11): place(sfx,whoosh(.45),bs(b)-.5,.3); place(sfx,hit(),bs(b)-.06,.35)
place(sfx,whoosh(.4),wt(4,10)-.35,.2)
# the dock: footsteps on the boards while he walks home
tt=wt(12,19)+.15; k=0
while tt<bs(13)-.2 and FS_WOOD: place(amb,FS_WOOD[k%len(FS_WOOD)],tt,.35*rs.uniform(.85,1.1),(.2 if k%2 else -.2)); tt+=.62; k+=1
# ---- the question: heartbeat from "Only one of them" through the 3 s pause ----
HB,_h=sf.read('audio/sfx/oga_heartbeat_slow_0.wav'); HB=HB.mean(1) if HB.ndim>1 else HB
if _h!=SR: HB=resample_poly(HB,SR,_h)
HB=HB[int(.2*SR):int(1.15*SR)]; HB=HB*np.minimum(1,(len(HB)-np.arange(len(HB)))/(.05*SR))
tt=bs(14)-.2; per=.95
while tt<bs(16)-.9: place(sfx,HB,tt,.55 if tt>be(15) else .4); tt+=per; per=max(.62,per-.02)
place(sfx,hit(),bs(15)-.12,.3)
place(sfx,riser(1.4),bs(16)-1.45,.3); place(sfx,boom(1.6,58),bs(16)-.05,.5)   # into the answer
# ---- the answer ----
place(sfx,whoosh(.45),wt(16,4)-.3,.25)                            # the figure turns
place(sfx,boom(1.8,52),we(16,49)+.04,.45)                         # "before he could write a word."
place(sfx,riser(1.0),wt(17,10)-1.0,.25)
place(sfx,boom(2.6,48),we(17,16)+.04,1.0); place(sfx,hit(),we(17,16)+.04,.3)   # "One day early."
if PLATE: place(sfx,PLATE[0],wt(18,5)+.1,.25)                     # Rose's teacup

# ---- more effects (the user, 2026-12-07: "add a bit more sound effects") ----
def owl():
    n=int(1.4*SR); tt=np.arange(n)/SR; x=np.zeros(n)
    for t0_,d_ in ((0,.35),(.5,.7)):
        m=(tt>=t0_)&(tt<t0_+d_); u=(tt-t0_)/d_; x+=np.where(m,np.sin(2*np.pi*(380-40*u)*tt+.5*np.sin(2*np.pi*6*tt))*np.sin(np.pi*np.clip(u,0,1))**1.5,0)
    return lp(x,1200)*.6
def thunder(dur=4.0): n=int(dur*SR); tt=np.arange(n)/SR; return hp(lp(rs.randn(n),140),25)*(np.exp(-tt/1.3)*np.minimum(1,tt/.25))*(1+.5*np.sin(2*np.pi*1.7*tt))*2.2
def foghorn(dur=2.6): n=int(dur*SR); tt=np.arange(n)/SR; x=sum(np.sign(np.sin(2*np.pi*f_*tt))*g_ for f_,g_ in ((98,1),(147,.5))); return lp(x,500)*np.minimum(1,tt/.3)*np.minimum(1,(dur-tt)/.6)*.5
def gull(): n=int(.9*SR); tt=np.arange(n)/SR; f_=np.interp(tt,[0,.15,.5,.9],[1400,2100,1500,1100]); return bp(np.sign(np.sin(2*np.pi*np.cumsum(f_)/SR)),900,3500)*np.sin(np.pi*tt/.9)**2*.3
def scribble(dur=1.6): n=int(dur*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),2500,8000)*(np.abs(np.sin(2*np.pi*3.3*tt))**3)*.5
def kaching():
    x=np.zeros(int(1.2*SR)); tt=np.arange(len(x))/SR
    for k_,(f_,d_) in enumerate(((2093,.5),(2637,.6),(3136,.7))): i_=int(k_*.05*SR); x[i_:]+=np.sin(2*np.pi*f_*tt[:len(x)-i_])*np.exp(-tt[:len(x)-i_]/d_)*.3
    x[:int(.15*SR)]+=bp(rs.randn(int(.15*SR)),3000,9000)*np.exp(-tt[:int(.15*SR)]/.03); return x
def flash(): n=int(.9*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),2000,8000)*np.exp(-tt/.01)*.8+np.sin(2*np.pi*np.cumsum(np.interp(tt,[0,.9],[3000,7000]))/SR)*np.exp(-tt/.35)*.06
def clang(): n=int(2.0*SR); tt=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f_*tt)*np.exp(-tt/d_)*g_ for f_,d_,g_ in ((180,.9,1),(407,.6,.6),(733,.4,.4),(1290,.25,.3))); return x*.5+lp(rs.randn(n),2000)*np.exp(-tt/.02)*.8
def breath(dur=.9): n=int(dur*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),400,3000)*np.sin(np.pi*tt/dur)**2*.4
def pickup(): n=int(.12*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),600,4000)*np.exp(-tt/.02)+np.sin(2*np.pi*500*tt)*np.exp(-tt/.03)*.4
place(sfx,thunder(),0.05,.55); place(sfx,owl(),2.6,.25,.4)                         # the hook: far thunder, an owl
if FLIP: place(sfx,FLIP[0],wt(1,23)+.05,.5)                                          # the notebook opens
place(sfx,scribble(1.8),wt(1,25),.35)                                                # he writes
place(sfx,pickup(),bs(2)+1.15,.5); CREAK and place(sfx,CREAK[0],bs(2)+.2,.3)         # the officer picks up; his chair creaks
place(sfx,breath(.7),bs(3)-.6,.35)                                                   # a breath before the whisper
if DOOR: place(sfx,DOOR[0],wt(4,7)-.05,.45,-.2)                                      # a car door at the house
place(sfx,kaching(),be(6)+.03,.2)                                                   # "He gets everything."
for b in (5,8,11): place(sfx,flash(),bs(b)+.02,.25)                                  # the mugshot camera on each name
if PLATE: place(sfx,PLATE[1 % len(PLATE)],bs(9)+.4,.3)                                # Rose sets down the tea
place(sfx,foghorn(),wt(12,7)-.2,.35); place(sfx,gull(),wt(12,14),.2,.5)              # the harbour: a ship's horn, a gull
place(sfx,clang(),we(16,54)+.03,.35)                                                 # "in jail" (the cell door)
place(sfx,static(1.4),wt(16,4)+.4,.15)                                               # the fake call, remembered
tk=be(15)+.2
while tk<bs(16)-.3: place(sfx,tick(),tk,.3); tk+=.5                                  # the clock, loud in the silence
# the end: the story closes (fire, a last low boom, the clock)
place(sfx,boom(3.0,45),be(18)+.35,.55); tk=be(18)+.5
while tk<D-.6: place(sfx,tick(),tk,.12); tk+=1.0
for x in SH[1:]:
    if rs.rand()<.5: place(sfx,whoosh(.3),x['t0']-.15,.08,rs.uniform(-.4,.4))
# ---- ambience by set ----
CRICK='audio/sfx/oga_crickets_1.wav'
def bed(path,n,off=0):
    x,_s=sf.read(path); x=x.mean(1) if x.ndim>1 else x
    if _s!=SR: x=resample_poly(x,SR,_s)
    return np.resize(np.roll(x,-off),n)
for i,x in enumerate(SH):
    t0=max(0,x['t0']); t1=SH[i+1]['t0'] if i+1<len(SH) else D; n=int((t1-t0)*SR)
    if n<=0: continue
    f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.12*SR))
    if x['set']=='manor': place(amb,bed(CRICK,n,int(t0*SR))*f,t0,.16); place(amb,water(n)*f,t0,.12)
    elif x['set']=='study':
        place(amb,crackle(n)*f,t0,.18)
        tk=t0+.1
        while tk<t1-.05: place(amb,tick(),tk,.12); tk+=1.0     # the mantel clock
    elif x['set']=='interview': place(amb,rain(n)*f,t0,.1); place(amb,lp(rs.randn(n),250)*f,t0,.03)
    else: place(amb,(lp(rs.randn(n),200)*.6+np.sin(2*np.pi*120*np.arange(n)/SR)*.05)*f,t0,.05)   # the lineup room hum
sfx+=amb; sfx=reverb(sfx,.2)
# ---- voice: episode 4's chain ----
vo,sr=sf.read('episodes/ep06/vo.wav'); vo=vo.mean(1) if vo.ndim>1 else vo
if sr!=SR: vo=resample_poly(vo,SR,sr)
vo=vo[:N] if len(vo)>=N else np.pad(vo,(0,N-len(vo))); vo=hp(vo,80); vo=vo+hp(vo,7500)*0.33
def follow(x,att,rel):
    hop=480; n=len(x)//hop; e=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)+1e-12) for i in range(n)]); y=np.zeros(n); a=np.exp(-hop/SR/att); r=np.exp(-hop/SR/rel); v=0
    for i in range(n): v=a*v+(1-a)*e[i] if e[i]>v else r*v+(1-r)*e[i]; y[i]=v
    return np.interp(np.arange(len(x)),np.arange(n)*hop,y)
ev=follow(vo,.01,.15); thr=.06; g=np.where(ev>thr,(thr/np.maximum(ev,1e-6))**(1-1/3),1.0); vo=vo*g; vo=vo/np.abs(vo).max()*.8
V=np.stack([vo,vo],1); vf=follow(vo,.15,.4)
sduck=1-.85*np.clip(vf/.03,0,1); sfx=sfx*sduck[:,None]
out=V+sfx*(.42*.32)
endi=int((D-1.6)*SR); out[endi:]*=np.linspace(1,0,len(out)-endi)[:,None]**2   # the end fades with the fire; out[:int(.03*SR)]*=np.linspace(0,1,int(.03*SR))[:,None]
out/=max(1e-6,np.abs(out).max())/.96
sf.write('audio/mix_raw.wav',out.astype(np.float32),SR,subtype='FLOAT')
print('sfx rms dB',round(20*np.log10(np.sqrt(np.mean(sfx**2))+1e-9),1),'written',D)
