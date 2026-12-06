# Episode 5 version 2 mix (2026-12-06): version 1's chain (audio/mix_ep05.py: voice processing, ducking, effects level) on the v2
# timeline (the Orus voice), cues moved to the v2 words and shots. Ambience and effects only, no music (the user: "Ambience only,
# no music"); after reel r14, the hits are heavier: the toll at zero, the jam, the crunch.
# usage: .venv/bin/python audio/mix_ep05x.py -> audio/mix_raw.wav ; then bash audio/norm.sh audio/mix_raw.wav public/ep05x_mix.wav (pacing test)
import json,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt
SR=48000; TL=json.load(open('src/episodes/ep05x/timeline.json')); D=TL['duration']; N=int(D*SR); B=[b['start'] for b in TL['beats']]+[D]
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
SH=json.load(open('episodes/ep05x/shots.json')); BE=TL['beats']; wt=lambda b,w: BE[b]['words'][w][1]; we=lambda b,w: BE[b]['words'][w][2]; t=np.arange(N)/SR
sfx=np.zeros((N,2)); amb=np.zeros((N,2))
def whoosh(dur=.45,f0=300,f1=2500): n=int(dur*SR); x=rs.randn(n); tt=np.arange(n)/SR; y=bp(x,200,5000); return y*np.sin(np.pi*tt/dur)**2
def tick(): n=int(.08*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),2500,7000)*np.exp(-tt/.006)+np.sin(2*np.pi*1800*tt)*np.exp(-tt/.01)*.4
def click(): n=int(.05*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),1500,6000)*np.exp(-tt/.006)+np.sin(2*np.pi*900*tt)*np.exp(-tt/.012)*.5
def chime(): a=bell(86,1.6,1.4); b=bell(93,1.6,1.4); k=int(.07*SR); a[k:]+=b[:len(a)-k]*.7; return a
def warmchord(): return sum(bell(n,3.2,.6) for n in (72,76,79,84))/3
# the tower bell: a big church bell (hum, prime, tierce, quint, nominal), and the same bell only felt (low thump)
def bigbell(dur=4.5,fr=196.0):
    tt=np.arange(int(dur*SR))/SR; x=np.zeros(len(tt))
    for m,g,dc in [(.5,.7,2.6),(1,1,1.6),(1.19,.55,1.0),(1.5,.35,.8),(2,.6,.7),(2.51,.25,.35),(3.01,.18,.25)]: x+=g*np.sin(2*np.pi*fr*m*tt+rs.rand()*6)*np.exp(-tt/dc)
    x+=bp(rs.randn(len(tt)),800,5000)*np.exp(-tt/.012)*.6
    return x*np.minimum(1,tt/.003)
def feltbell(): x=lp(bigbell(3.0),180)*2.2; n=len(x); tt=np.arange(n)/SR; return x*np.exp(-tt/.5)
def thud(): x=lp(KNOCK[rs.randint(len(KNOCK))],600)*1.2; return x
def snore(dur=1.7):
    n=int(dur*SR); tt=np.arange(n)/SR; inh=np.clip(tt/dur*1.6,0,1); env_=np.sin(np.pi*np.clip(tt/(dur*.62),0,1))**1.5
    buzz=(1+.8*np.sign(np.sin(2*np.pi*(28+6*tt)*tt)))*lp(rs.randn(n),420); return buzz*env_*.6+bp(rs.randn(n),300,1500)*env_*.15
def crackle(n,dens=60):
    x=lp(rs.randn(n),500)*.25; k=rs.rand(n)<dens/SR; imp=np.zeros(n); imp[k]=rs.uniform(-1,1,k.sum()); x+=bp(np.convolve(imp,np.exp(-np.arange(200)/25),'same'),900,6000)*1.4; return x
def siren(dur):
    n=int(dur*SR); tt=np.arange(n)/SR; fr=np.where(np.sin(2*np.pi*tt/1.0)>0,700,940); x=np.sign(np.sin(2*np.pi*np.cumsum(fr)/SR)); return bp(x,500,2500)*.5*np.minimum(1,tt/.3)
def tink(): return bell(98,.5,1.6)*.7
def flap(): n=int(.25*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),400,2500)*(np.sin(2*np.pi*14*tt)>0)*np.exp(-tt/.12)
def moo(dur=1.3):
    n=int(dur*SR); tt=np.arange(n)/SR; f0=np.interp(tt,[0,.25,dur*.7,dur],[95,120,110,80]); x=np.sign(np.sin(2*np.pi*np.cumsum(f0)/SR))
    y=bp(x,250,900)+bp(x,900,1400)*.4; return y*np.sin(np.pi*np.clip(tt/dur,0,1))**.8*.8
def rustle(dur=.7): n=int(dur*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),1500,7000)*np.exp(-tt/.18)*(.6+.4*np.sin(2*np.pi*23*tt))

# ---- ambience beds by set (from the shot list) ----
def bed(path,n,off=0):
    x,_s=sf.read(path); x=x.mean(1) if x.ndim>1 else x
    if _s!=SR: x=resample_poly(x,SR,_s)
    y=np.resize(np.roll(x,-off),n); f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.2*SR)); return y*f
BIRDS='audio/sfx/oga_birds-isaiah658.wav'; CRICK='audio/sfx/oga_crickets_1.wav'
for i,x in enumerate(SH):
    t0=max(0,x['t0']); t1=SH[i+1]['t0'] if i+1<len(SH) else D; n=int((t1-t0)*SR)
    if n<=0: continue
    fd=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.2*SR))
    if x['set']=='town' and x['mode']=='night': place(amb,bed(CRICK,n,int(t0*SR))*fd,t0,.12); place(amb,lp(rs.randn(n),300)*fd*.05,t0,1.0)
    elif x['mode']=='night': place(amb,lp(rs.randn(n),250)*fd*.03,t0,1.0)
    elif x['set']=='town' and x['mode']=='dusk': place(amb,bed(CRICK,n,int(t0*SR))*fd,t0,.14); place(amb,lp(rs.randn(n),400)*fd*.04,t0,1.0)
    elif x['set']=='town' and x['mode']=='snow': place(amb,lp(rs.randn(n),400)*fd*.03,t0,1.0)
    elif x['set']=='town': place(amb,bed(BIRDS,n,int(t0*SR)),t0,.24); place(amb,lp(rs.randn(n),500)*fd*.04,t0,1.0)
    else: place(amb,lp(rs.randn(n),250)*fd*.03,t0,1.0); place(amb,bed(BIRDS,n,int(t0*SR))*fd,t0,.05 if x['mode']!='dusk' else 0)
def steps(a,b_,rate,g,FS):
    tt=a+.08; k=0
    while tt<b_-.1:
        place(amb,FS[k%len(FS)],tt,g*rs.uniform(.8,1.1),(.25 if k%2 else -.25)); tt+=rate*rs.uniform(.92,1.08); k+=1

# ---- episode 5 instruments ----
def riser2(dur=1.2): n=int(dur*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),800,6000)*(tt/dur)**2
def toll(dur=4.0): return bigbell(dur,98.0)                                    # the clock's death toll: a low bell
def cough(): n=int(.32*SR); tt=np.arange(n)/SR; x=bp(rs.randn(n),250,2200)*np.exp(-tt/.09); x[int(.14*SR):]+=bp(rs.randn(n-int(.14*SR)),250,2000)*np.exp(-tt[:n-int(.14*SR)]/.07)*.7; return x
def clank():
    a=PLATE[rs.randint(len(PLATE))]*1.2; b=bell(79,.7,2.0)*.25; n=max(len(a),len(b)); return np.pad(a,(0,n-len(a)))+np.pad(b,(0,n-len(b)))
def boom(dur=1.4,fr=48.0): tt=np.arange(int(dur*SR))/SR; return (np.sin(2*np.pi*fr*tt*np.exp(-tt*.6))*np.exp(-tt/.35)+lp(rs.randn(len(tt)),150)*np.exp(-tt/.15)*.6)*np.minimum(1,tt/.004)
def crunch():   # metal jams: a heavy wood/metal knock, a burst of grit, a ringing clank and a low boom under it
    n=int(.9*SR); tt=np.arange(n)/SR; k0=KNOCK[0]; x=lp(k0[:n] if len(k0)>=n else np.pad(k0,(0,n-len(k0))),900)*1.6
    k=rs.rand(n)<500/SR; imp=np.zeros(n); imp[k]=rs.uniform(-1,1,k.sum()); x+=bp(np.convolve(imp,np.exp(-np.arange(300)/40),'same'),700,6000)*np.exp(-tt/.25)*2.4
    c=clank()*1.1; b=boom()*.9; m=max(n,len(c),len(b)); return np.pad(x,(0,m-n))+np.pad(c,(0,m-len(c)))+np.pad(b,(0,m-len(b)))
def grind(dur):   # the wrench in the teeth: a metal screech that stutters with the gears
    n=int(dur*SR); tt=np.arange(n)/SR; fr=1400+300*np.sin(2*np.pi*3*tt); x=bp(np.sign(np.sin(2*np.pi*np.cumsum(fr)/SR))+rs.randn(n)*.6,900,5000)
    return x*(.55+.45*(np.sin(2*np.pi*7*tt)>0))*np.minimum(1,np.minimum(tt,dur-tt)/.08)*.35
def beep(): n=int(.12*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*1000*tt)*np.minimum(1,np.minimum(tt,.12-tt)/.01)*.5
def wind(dur): n=int(dur*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),250,1200)*(.6+.4*np.sin(2*np.pi*.23*tt+1))*np.minimum(1,np.minimum(tt,dur-tt)/.4)
def gears(dur,rate=4.0):   # the works inside the column: fast clicks over a low rumble
    n=int(dur*SR); x=lp(rs.randn(n),180)*.25; tt=0.0
    while tt<dur-.06: c=click(); i=int(tt*SR); x[i:i+len(c)]+=c[:n-i]*.7; tt+=1/rate
    return x
def keyturn(): a=click(); b=click(); k=int(.09*SR); n=len(a)+k; y=np.zeros(n); y[:len(a)]+=a; y[k:k+len(b)]+=b*1.2; return y
# the clock ticks once a second whenever it is in a shot and still running (it stops for good at "Crunch")
STOP=BE[17]['start']-.02
def clock_shot(x): return x['set']=='town' and x['t0']<STOP and x['mode']!='snow'
for x in SH:
    if not clock_shot(x): continue
    tt=np.ceil(x['t0']); g=.32 if x['t0']<BE[13]['start'] else .5
    while tt<min(x['t1'],STOP): place(sfx,tick(),tt,g); tt+=1.0
# tension holds: one heavier clock tick in the middle of every held pause while the clock still runs (the silence after "Crunch" stays empty)
_W=[w for b in BE for w in b['words']]
for _a,_b in zip(_W,_W[1:]):
    _g=_b[1]-_a[2]
    if _g>.5 and _a[2]<STOP: place(sfx,lp(tick(),2500)*2.0+tick()*.6,_a[2]+_g*.5,.5)
# ---- A ----
place(sfx,whoosh(.5,300,2500),0,.18); place(sfx,toll(5.0),.02,.22)                       # frame 0: a hit
Z1=we(1,3)+.06
place(sfx,toll(),Z1-.02,.6); place(sfx,boom(),Z1-.02,.35)                                 # zero: the toll, the white flash
place(sfx,thud(),wt(1,4)+.33,.35); place(sfx,CLOTH[1],wt(1,4)+.05,.25)                   # somebody drops
place(sfx,chime(),wt(1,11)-.05,.12)                                                       # a new number
steps_list=[(wt(2,3),wt(2,6)-.1,.2,.3,FS_CON)]                                            # Ray runs
place(sfx,whoosh(.35),wt(2,6)-.05,.2); place(sfx,CLOTH[0],wt(2,6)+.3,.45); place(sfx,thud(),wt(2,6)+.38,.25)   # dives under the bed
place(sfx,CLOTH[2],wt(2,12)-.2,.35)                                                       # and out
place(sfx,PLATE[1],wt(3,5),.2)                                                            # the doctor's cup
place(sfx,whoosh(.5,300,2000),wt(4,4)-.25,.14)                                            # into 1979
WIN=(wt(4,4)-.05,BE[5]['start'])
place(amb,wind(WIN[1]-WIN[0]),WIN[0],.22)
PG,_p=sf.read('audio/sfx/playground.wav'); PG=PG.mean(1) if PG.ndim>1 else PG; PG=resample_poly(PG,SR,_p) if _p!=SR else PG
place(amb,PG[:int((WIN[1]-wt(4,14)+.2)*SR)]*np.minimum(1,np.arange(min(len(PG),int((WIN[1]-wt(4,14)+.2)*SR)))/(.3*SR)),wt(4,14)-.1,.35)   # "Nobody died": cheering
# ---- B ----
place(sfx,gears(wt(5,4)-BE[5]['start']),BE[5]['start'],.28)                              # the open clock, working
place(sfx,keyturn(),wt(5,11)+.05,.6); place(sfx,CREAK[1],wt(5,12)+.05,.35)               # his key, the back opens
place(sfx,gears(wt(5,21)-wt(5,14)),wt(5,14)-.05,.28)                                       # every gear, every spring
place(sfx,tink(),wt(5,24)+.35,.5); place(sfx,PLATE[2],wt(5,25)+.05,.25)                   # the key into the tin
# ---- C ----
place(sfx,cough(),wt(7,3)+.05,.5); place(sfx,cough(),we(7,5)+.1,.4)
place(sfx,CLOTH[3],wt(9,13),.35)                                                          # the hat comes off
HB,_h=sf.read('audio/sfx/oga_heartbeat_slow_0.wav'); HB=HB.mean(1) if HB.ndim>1 else HB; HB=HB[int(.2*SR):int(1.15*SR)]; HB=HB*np.minimum(1,(len(HB)-np.arange(len(HB)))/(.05*SR))
tt_=BE[10]['start']
while tt_<BE[12]['start']-.3: place(sfx,HB,tt_,.35); tt_+=.95
# ---- D ----
place(sfx,whoosh(.4,300,2500),wt(12,1)-.1,.25)                                            # he remembers (snap zoom)
place(sfx,whoosh(.5,300,2500),wt(12,3)-.2,.16); place(amb,wind(BE[13]['start']-wt(12,3)),wt(12,3)-.05,.18)   # the lucky winter, remembered
place(sfx,feltbell(),wt(13,7)+.05,.35)                                                     # "People die": the morning it hit zero
place(sfx,riser2(1.0),BE[14]['start']-1.0,.16)
place(sfx,tink(),wt(14,3)-.05,.5); place(sfx,clank(),wt(14,4)+.25,.3)                      # the key, the wrench
place(sfx,whoosh(.4),wt(14,7)-.1,.2); steps_list+=[(wt(14,7),BE[15]['start']+.6,.2,.36,FS_CON)]   # running in the night
place(sfx,keyturn(),wt(15,3)-.1,.6); place(sfx,CREAK[2],wt(15,3)+.05,.5)                  # the door
place(sfx,gears(BE[17]['start']-wt(15,6),5.0),wt(15,6)-.05,.42)                           # gears everywhere
JAM=wt(16,2)+.05
place(sfx,clank(),JAM,.7); place(sfx,boom(.8,60),JAM,.2)                                   # the wrench goes in
place(sfx,grind(BE[17]['start']-JAM-.1),JAM+.1,.4)                                         # grinding
for w in (9,10): place(sfx,tick(),wt(16,w)-.05,.8)                                         # three, two: loud
tt_=wt(16,0)
while tt_<BE[17]['start']-.25: place(sfx,HB,tt_,.45); tt_+=.62
place(sfx,crunch(),BE[17]['start']-.04,1.0)                                                # Crunch.
# ---- E: the clock never ticks again ----
for x in SH:
    if x['set']=='ward':
        tt=x['t0']+.2
        while tt<x['t1']: place(sfx,beep(),tt,.18,.3); place(sfx,beep(),tt+.37,.12,-.3); tt+=.8
place(sfx,CLOTH[1],wt(21,7),.4)
place(amb,wind(D-wt(23,6)+.1),wt(23,6)-.1,.2)                                             # the stopped clock, wind only
for a,b_,rate,g,FS in steps_list: steps(a,b_,rate,g,FS)
sfx+=amb
sfx=reverb(sfx,.22)
# voice
vo,sr=sf.read('episodes/ep05x/vo.wav'); vo=vo[:N] if len(vo)>=N else np.pad(vo,(0,N-len(vo))); vo=hp(vo,80); vo=vo+hp(vo,7500)*0.33
def follow(x,att,rel):
    hop=480; n=len(x)//hop; e=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)+1e-12) for i in range(n)]); y=np.zeros(n); a=np.exp(-hop/SR/att); r=np.exp(-hop/SR/rel); v=0
    for i in range(n): v=a*v+(1-a)*e[i] if e[i]>v else r*v+(1-r)*e[i]; y[i]=v
    return np.interp(np.arange(len(x)),np.arange(n)*hop,y)
ev=follow(vo,.01,.15); thr=.06; g=np.where(ev>thr,(thr/np.maximum(ev,1e-6))**(1-1/3),1.0); vo=vo*g; vo=vo/np.abs(vo).max()*.8
V=np.stack([vo,vo],1)
vf=follow(vo,.15,.4); duck=1-.5*np.clip(vf/.03,0,1)
gate=np.ones(N)
sduck=np.ones(N); _i=0; sduck[_i:]=1-.85*np.clip(vf[_i:]/.03,0,1); sfx=sfx*sduck[:,None]
out=V+sfx*(.42*.56*np.clip(gate*1.2,0,1))[:,None]   # effects level matched to episode 3 by tools/match_episode.py ("effects between lines")
# short fade at the very end, tiny fade-in at start
endi=int((D-.45)*SR); out[endi:]*=np.linspace(1,0,len(out)-endi)[:,None]**6; out[:int(.03*SR)]*=np.linspace(0,1,int(.03*SR))[:,None]
out/=max(1e-6,np.abs(out).max())/.96
sf.write('audio/mix_raw.wav',out.astype(np.float32),SR,subtype='FLOAT')
for name,x in (('sfx',sfx),): print(name,'rms dB',round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1))
print('written',D)

