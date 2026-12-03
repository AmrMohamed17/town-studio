# Episode 4 mix on the episode 1 recipe (audio/mix.py via mix_ep03.py): same instruments, voice chain, levels and ducking; cues for this story.
# Delivered without music (the user's rule): voice plus sound effects. The twist is in the sound: from "I felt every ring" the bell is
# only felt (muffled thumps), and from "I've never heard anything" every effect drops out until the bell returns on "Four".
# usage: .venv/bin/python audio/mix_ep04.py -> audio/mix_raw.wav ; then bash audio/norm.sh audio/mix_raw.wav public/ep04_mix.wav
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
SH=json.load(open('episodes/ep04/shots.json')); BE=TL['beats']; wt=lambda b,w: BE[b]['words'][w][1]; we=lambda b,w: BE[b]['words'][w][2]; t=np.arange(N)/SR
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
def slide(dur=1.4): n=int(dur*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),300,2500)*np.sin(np.pi*tt/dur)**.7*.8
def alarm(dur): n=int(dur*SR); tt=np.arange(n)/SR; g=((tt%.5)<.12).astype(float); return np.sin(2*np.pi*3100*tt)*g*.5
def ringback(dur): n=int(dur*SR); tt=np.arange(n)/SR; g=((tt%3.0)<1.6).astype(float); return (np.sin(2*np.pi*440*tt)+np.sin(2*np.pi*480*tt))*g*.25
def scrape(dur): n=int(dur*SR); tt=np.arange(n)/SR; return lp(rs.randn(n),900)*(.5+.5*np.abs(np.sin(2*np.pi*1.4*tt)))*np.minimum(1,np.minimum(tt,dur-tt)/.1)
def riser2(dur=1.2): n=int(dur*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),800,6000)*(tt/dur)**2
# ---- A ----
tNine=wt(0,5)
for k_ in range(3): place(sfx,bigbell(),tNine-.25+k_*1.5,.55)
for k_,dt in enumerate([.35,.47,.6]): place(sfx,thud(),wt(0,9)+dt+.03*k_,.32,(-.3,.3,0)[k_])
for k_ in range(2): place(sfx,bigbell(),BE[1]['start']-.05+k_*1.5,.45)
place(sfx,thud(),wt(1,14)+.33,.45)
place(sfx,bigbell(),wt(1,21)-.25,.5); place(sfx,bigbell(),wt(1,21)+1.25,.35)
place(sfx,chime(),we(2,5)+.05,.12)                                                     # "built different"
place(sfx,bigbell(),BE[3]['start']-.1,.25)                                             # nine, from my window
for j,dt in enumerate([0,.15,.3,.1]): place(sfx,thud(),wt(3,9)+dt+.3,.25,(-.3,.3,0,.2)[j])
place(sfx,rustle(),wt(3,16)+.2,.55); place(sfx,thud(),wt(3,16)+.25,.3)                # Ray, into his hedge
place(sfx,bigbell(),BE[4]['start']-.1,.2); place(sfx,slide(1.5),wt(4,4)+.3,.4)        # Jake's sled at nine
place(sfx,moo(),we(4,19)+.05,.35)                                                      # the cow
# ---- C ----
place(sfx,whoosh(.4,300,2200),wt(5,6)-.1,.12)
place(sfx,CLOTH[0],BE[6]['start']+.3,.45); place(sfx,CLOTH[1],BE[6]['start']+.8,.4)
place(sfx,ringback(4.0),BE[7]['start']+.25,.25)                                         # the phone rings and rings
for j,pn in enumerate([-.4,.2,.5,-.1]): place(sfx,snore(1.4),wt(7,3)+.1+j*.25,.2,pn)  # the firemen
# ---- D: the reveal ----
place(sfx,riser2(1.0),BE[9]['start']-1.0,.18); place(sfx,warmchord(),we(9,8)+.05,.4)  # "My room isn't in this town."
place(sfx,bigbell(3.5),we(10,13)+.05,.35)                                                # "the bell's just a bell"
place(sfx,moo(1.0),we(11,11)+.05,.25)
place(sfx,whoosh(.4,300,2500),BE[12]['start']-.1,.12); place(sfx,chime(),we(13,11)+.05,.1)
# ---- E ----
tDrag=BE[14]['start']; place(sfx,scrape(BE[15]['start']-tDrag-.1),tDrag+.05,.35)
place(sfx,warmchord(),wt(15,1)-.05,.3)                                                  # she wakes past the line
place(sfx,CREAK[0],wt(15,6),.45); place(sfx,thud(),wt(15,9)+.25,.25)                  # out of the window
place(sfx,siren(3.0),BE[15]['start']+.8,.08,-.3)
place(sfx,rustle(),wt(16,6)+.05,.45)                                                     # Ray, into the hedge again
place(sfx,moo(1.2),we(17,5)+.05,.4)                                                      # the last word goes to the cow
for x in SH[1:]:
    if rs.rand()<.3: place(sfx,whoosh(.3,400,3000),x['t0']-.12,.07,rs.uniform(-.4,.4))
# ---- ambience beds by set (from the shot list) ----
def bed(path,n,off=0):
    x,_s=sf.read(path); x=x.mean(1) if x.ndim>1 else x
    if _s!=SR: x=resample_poly(x,SR,_s)
    y=np.resize(np.roll(x,-off),n); f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.2*SR)); return y*f
BIRDS='audio/sfx/oga_birds-isaiah658.wav'; CRICK='audio/sfx/oga_crickets_1.wav'
FLASH=(BE[12]['start']-.05,BE[14]['start']-.05)     # the memories in the house: no fire
for i,x in enumerate(SH):
    t0=max(0,x['t0']); t1=SH[i+1]['t0'] if i+1<len(SH) else D; n=int((t1-t0)*SR)
    if n<=0: continue
    f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.2*SR))
    if x['set']=='town' and x['mode']=='night': place(amb,bed(CRICK,n,int(t0*SR))*f,t0,.16); place(amb,lp(rs.randn(n),400)*f*.04,t0,1.0)
    elif x['set']=='town': place(amb,bed(BIRDS,n,int(t0*SR)),t0,.26); place(amb,lp(rs.randn(n),500)*f*.04,t0,1.0)
    elif x['set']=='living' and not (FLASH[0]<=t0<FLASH[1]):
        place(amb,crackle(n)*f,t0,.22); place(amb,lp(rs.randn(n),200)*f*.05,t0,1.0)
        if t0>BE[5]['start']+1: place(amb,alarm(t1-t0)*f,t0,.12)          # the smoke alarm beeps; nobody in town wakes
    else: place(amb,lp(rs.randn(n),250)*f*.03,t0,1.0); place(amb,bed(BIRDS,n,int(t0*SR))*f,t0,.07)
HB,_h=sf.read('audio/sfx/oga_heartbeat_slow_0.wav'); HB=HB.mean(1) if HB.ndim>1 else HB; HB=HB[int(.2*SR):int(1.15*SR)]; HB=HB*np.minimum(1,(len(HB)-np.arange(len(HB)))/(.05*SR))
tt_=BE[6]['start']
while tt_<BE[9]['start']-.3: place(sfx,HB,tt_,.4); tt_+=.85
tt_=BE[14]['start']
while tt_<BE[15]['start']-.2: place(sfx,HB,tt_,.35); tt_+=.7
def steps(a,b_,rate,g,FS):
    tt=a+.08; k=0
    while tt<b_-.1:
        place(amb,FS[k%len(FS)],tt,g*rs.uniform(.8,1.1),(.25 if k%2 else -.25)); tt+=rate*rs.uniform(.92,1.08); k+=1
for a,b_,rate,g,FS in [(0,1.85,.42,.3,FS_CON),(wt(1,10)-.1,wt(1,14),.45,.3,FS_CON),(BE[3]['start'],wt(3,9)+.2,.45,.22,FS_CON),(wt(3,13)-.2,wt(3,16),.45,.25,FS_CON),(BE[14]['start'],BE[15]['start']-.1,.5,.3,FS_WOOD)]:
    steps(a,b_,rate,g,FS)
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
out=V+sfx*(.42*.32*np.clip(gate*1.2,0,1))[:,None]   # effects level matched to episode 3 by tools/match_episode.py ("effects between lines")
# short fade at the very end, tiny fade-in at start
endi=int((D-.45)*SR); out[endi:]*=np.linspace(1,0,len(out)-endi)[:,None]**6; out[:int(.03*SR)]*=np.linspace(0,1,int(.03*SR))[:,None]
out/=max(1e-6,np.abs(out).max())/.96
sf.write('audio/mix_raw.wav',out.astype(np.float32),SR,subtype='FLOAT')
for name,x in (('sfx',sfx),): print(name,'rms dB',round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1))
print('written',D)
