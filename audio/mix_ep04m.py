# Episode 4 "The Mirror" mix: the episode 4 template (audio/mix_ep04.py = the episode 1 recipe) with its helpers, voice chain, levels and ducking
# unchanged; only the cues are this story's. No music. Winter wind, snow and ice steps, a mirror shimmer when a reflection is "tomorrow",
# the ice crack in the pause after "Seven forty", the splash, and the same shimmer as his hand goes through her mitten.
# usage: .venv/bin/python audio/mix_ep04m.py -> audio/mix_raw.wav ; then bash audio/norm.sh audio/mix_raw.wav public/ep04_mix.wav
import json,os,numpy as np,soundfile as sf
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
def bed(path,n,off=0):
    x,_s=sf.read(path); x=x.mean(1) if x.ndim>1 else x
    if _s!=SR: x=resample_poly(x,SR,_s)
    y=np.resize(np.roll(x,-off),n); f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.2*SR)); return y*f
BIRDS='audio/sfx/oga_birds-isaiah658.wav'; CRICK='audio/sfx/oga_crickets_1.wav'
we=lambda b,w: BE[b]['words'][w][2]
# ---- this story's instruments ----
def wind(n,base=.5):                     # a cold outdoor wind: low rumble plus a slowly moving whistle band
    tt=np.arange(n)/SR; x=lp(rs.randn(n),350)*.6; s=(.55+.45*np.sin(2*np.pi*.09*tt+1.3))*(.7+.3*np.sin(2*np.pi*.23*tt))
    w=bp(rs.randn(n),600,1400)*.25*s; f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.15*SR)); return (x*(.8+.2*s)+w)*f*base
def snowstep():                           # a crunch: short dense grains of high noise
    n=int(.16*SR); tt=np.arange(n)/SR; g=(rs.rand(n)<.25).astype(float); return bp(rs.randn(n)*g,700,6000)*np.exp(-tt/.05)*1.4+lp(rs.randn(n),300)*np.exp(-tt/.03)*.5
def icestep(): x=snowstep()*.6; n=int(.25*SR); tt=np.arange(n)/SR; t=np.sin(2*np.pi*(1500-2400*tt)*tt)*np.exp(-tt/.05)*.12; y=np.zeros(n); y[:len(x)]+=x; return y+t
def icecreak(dur=.7):                     # a stressed-ice groan: a creak sample, slowed and darkened
    c=CREAK[rs.randint(len(CREAK))]; c=resample_poly(c,3,2)[:int(dur*SR)]; return lp(c,1800)*1.3
def crack():                              # the ice breaking: a sharp snap, a low thump, and the ringing "pew" of lake ice
    n=int(1.6*SR); tt=np.arange(n)/SR; y=hp(rs.randn(n),1500)*np.exp(-tt/.012)*1.6
    y+=lp(rs.randn(n),160)*np.exp(-tt/.12)*1.4
    for d,f0 in ((0,3200),(.05,2600),(.13,3600)):
        u=np.clip(tt-d,0,None); y+=np.sin(2*np.pi*(f0*u-f0*.9*u*u/ .9))*np.exp(-u/.22)*(tt>=d)*.22
    y+=bp(rs.randn(n),1500,7000)*(rs.rand(n)<.02)*np.exp(-tt/.35)*1.5   # small splinters
    return y
def splash():
    n=int(1.4*SR); tt=np.arange(n)/SR; y=lp(rs.randn(n),3500)*np.exp(-tt/.25)*np.minimum(1,tt/.02)
    for k in range(14): d=rs.uniform(.15,1.1); u=np.clip(tt-d,0,None); f0=rs.uniform(500,1300); y+=np.sin(2*np.pi*f0*(1+3*u)*u)*np.exp(-u/.03)*(tt>=d)*.18
    return y
def shimmer(dur=1.4):                     # the mirror: a soft glassy chord swelling in
    n=int(dur*SR); tt=np.arange(n)/SR; y=sum(np.sin(2*np.pi*f(m)*tt+i)*(1+.004*np.sin(2*np.pi*5*tt)) for i,m in enumerate((88,93,95,100)))/4
    return y*np.sin(np.pi*np.minimum(1,tt/dur))**2*.5+hp(rs.randn(n),6000)*np.sin(np.pi*tt/dur)**2*.05
def drip(): n=int(.15*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*(900+1400*tt)*tt)*np.exp(-tt/.025)*.5
DOORC=smp('doorClose_*.ogg'); FS_CARP=smp('footstep_carpet_*.ogg')
def glide(dur=.8):                        # a skate blade: a bright hiss that swells and fades, over a faint low scrape
    n=int(dur*SR); tt=np.arange(n)/SR; e=np.sin(np.pi*tt/dur)**1.5; return bp(rs.randn(n),2500,8000)*e*.5+lp(rs.randn(n),500)*e*.25
def lap(n):                               # black water in the hole: slow, dark lapping
    tt=np.arange(n)/SR; m=(.5+.5*np.sin(2*np.pi*.7*tt))*(.6+.4*np.sin(2*np.pi*.31*tt+1)); f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.2*SR)); return lp(rs.randn(n),450)*m*f*.5
def hum(n): tt=np.arange(n)/SR; f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.05*SR)); return (np.sin(2*np.pi*60*tt)*.5+np.sin(2*np.pi*120*tt)*.25)*.02*f   # the fridge
def clocktick(): n=int(.04*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),2000,6000)*np.exp(-tt/.004)*.6
def roomtone(n): x=lp(rs.randn(n),250)*.03; f_=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.05*SR)); return x*f_
# ---- ambience by set (from the shot list) ----
for i,x in enumerate(SH):
    t0=max(0,x['t0']); t1=SH[i+1]['t0'] if i+1<len(SH) else D; n=int((t1-t0)*SR)
    if x['set']=='town': place(amb,wind(n,.55),t0,.5); place(amb,bed(BIRDS,n,int(t0*SR))*np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.15*SR)),t0,.05 if x['mode']=='dawn' else .08)
    elif x['set']=='bath':
        place(amb,roomtone(n),t0,2.0); place(amb,lp(wind(n,.3),300),t0,.25)                     # the wind outside, through the wall
        for tt in np.arange(t0+.6,t1-.1,1.9): place(amb,drip(),tt+rs.uniform(-.2,.2),.05,.3)    # a slow tap drip
    elif x['set']=='kitchen':
        place(amb,roomtone(n),t0,2.0); place(amb,lp(wind(n,.3),300),t0,.2 if x['mode']=='night' else .12); place(amb,hum(n),t0,1.0)
    elif x['set']=='kids':
        place(amb,roomtone(n),t0,2.0); place(amb,lp(wind(n,.3),300),t0,.25 if x['mode']=='night' else .12)
        if x['mode']=='night':
            for tt in np.arange(t0+.3,t1-.05,1.0): place(amb,clocktick(),tt,.05,-.3)   # the bedside clock in the quiet
# ---- A: the rule and the three mirrors ----
for tt in np.arange(.1,1.15,.42): place(sfx,snowstep(),tt+rs.uniform(-.03,.03),.16,rs.uniform(-.4,.4))   # people crossing the snowy street
place(sfx,shimmer(1.6),1.05,.7)                         # cut to the bathroom: her reflection has tomorrow's haircut
place(sfx,shimmer(1.4),SH[2]['t0']-.15,.65)              # Jake's black eye
place(sfx,lp(shimmer(1.8),900),SH[3]['t0']-.15,.5); place(sfx,lp(shimmer(1.4),1200),we(3,8)+.02,.9)   # and in the pause after "The mirror is empty."      # the empty mirror: the same shimmer, hollow
place(sfx,CLOTH[1]*.8,wt(3,9)-.05,.35); place(sfx,FS_CON[2],wt(3,9)+.35,.14)   # Mr Grey turns away from it
place(sfx,tink(),wt(4,1)+.2,.25,-.2)                                            # the bride's reflection: a ring
place(sfx,CLOTH[2]*.7,wt(4,6)-.05,.3); place(sfx,lp(shimmer(1.2),1500),wt(4,6)+.1,.35)   # Uncle Ray leans in
place(sfx,lp(slide(.6),700),we(4,10)-.1,.18)                                       # and sags
place(sfx,PLATE[0],BE[5]['start']-.15,.35,.2)                                      # Mom at the sink
# ---- B: Leo ----
place(sfx,CLOTH[3]*.7,BE[6]['start']+.05,.3)                                       # "Me?"
place(sfx,FLIP[0],wt(6,15)+.1,.25,.3)                                              # Mom turns a page, doesn't look up
place(sfx,CREAK[0]*.7,SH[10]['t0']+.1,.25); place(sfx,CLOTH[1]*.6,SH[10]['t0']+.05,.3)   # he flops on his bed
for tt in np.arange(SH[11]['t0']+.1,SH[13]['t0']-.2,.75): place(sfx,glide(rs.uniform(.6,.8)),tt,.4,rs.uniform(-.3,.3))   # he skates
for w in (13,15,16,17): place(sfx,icestep(),wt(7,w)+.18,.6,.1)                    # little Bea's counted steps
for i in range(3): place(sfx,flap(),wt(8,5)+.1+i*.45,.25,-.3)                     # the huge mittens flapping
place(sfx,CLOTH[0]*.8,wt(8,13)-.05,.35,.3)                                         # she lifts a corner of the cloth
place(sfx,FS_WOOD[1],wt(8,17)+.05,.12,-.2)                                         # he turns away
# ---- C: the morning ----
place(sfx,PLATE[1],BE[10]['start']+.25,.3,.2)
place(sfx,lp(shimmer(1.8),900),SH[18]['t0']-.1,.55)                                # Bea's mirror: hollow, empty
for i in range(5): place(sfx,clocktick(),SH[19]['t0']+.05+i*.25,.25,-.2)           # 7:40
place(sfx,lp(feltbell(),300),we(10,16)+.03,.5)                                     # in the pause after "Seven forty"
place(sfx,DOORC[0]*.9,BE[11]['start']-.35,.45,.3)                                  # Mom bursts in (before her voice)
for i in range(2): place(sfx,FS_WOOD[i+2],BE[11]['start']-.2+i*.3,.18,.2)
place(sfx,CLOTH[2]*.6,BE[12]['start']+.2,.25)                                      # the stethoscope comes down
place(sfx,FS_WOOD[3],BE[13]['start']+.1,.12); place(sfx,CLOTH[3]*.5,wt(13,1),.2)   # Leo at Dad's side
place(sfx,snore(1.7),SH[25]['t0']+.35,.05,-.3)                                     # Dad dozing by the back door
place(sfx,snore(1.9),SH[26]['t0']+.3,.04,.3)                                       # Mom asleep on the floor
for w in (22,24,25): place(sfx,click(),wt(15,w)-.05,.3,-.3)                        # the clock jumps on each number
# ---- D: the plan ----
place(sfx,CLOTH[0]*.8,wt(16,2)-.1,.35); place(sfx,FS_WOOD[0],wt(16,2)+.3,.15)      # "it hit me": he springs up
for tt in np.arange(SH[29]['t0']+.2,SH[30]['t0']-.3,.8): place(sfx,glide(.75),tt,.4,rs.uniform(-.3,.3))   # every morning on the pond
place(sfx,CLOTH[1]*.6,wt(17,9)-.2,.25)                                             # her eyes open
place(sfx,CLOTH[2]*.8,BE[18]['start']-.2,.35); place(sfx,CREAK[1]*.6,BE[18]['start']-.1,.2)   # she sits up in bed
place(sfx,CREAK[2]*.8,BE[19]['start']-.15,.35,.3); place(sfx,DOORC[1]*.6,BE[19]['start']+1.4,.25,.3)   # out the front door
for tt in np.arange(BE[19]['start']+.3,wt(19,12)-.2,.42): place(sfx,snowstep(),tt+rs.uniform(-.03,.03),.14,rs.uniform(-.4,.4))   # through the snow
place(sfx,icestep(),SH[36]['t0']+.25,.8,-.1)                                       # the ice holds under him
# ---- D: the pond ----
for w in range(4): place(sfx,icestep(),we(20,w)+.12,1.2,-.15)                   # Bea steps out on each count
place(sfx,icecreak(.8),we(20,3)+.05,.3)                                          # after "Four": the ice groans
place(sfx,crack(),we(21,1)+.05,1.6)                                              # in the pause after "Seven forty"
place(sfx,splash()*.5,wt(21,3)+.25,.42); place(sfx,CLOTH[0],wt(21,3)-.2,.35)    # she slips in to her waist; Leo lunges
place(sfx,splash(),wt(21,12)+.1,.5)                                              # she drops through his fist
place(sfx,lp(splash(),900),we(21,14)+.1,.45)                                     # in the pause after "through it.": the water closes over her
place(sfx,whoosh(.4),wt(21,12)-.12,.1); place(sfx,shimmer(1.3),wt(21,12),.6)   # his hand goes straight through: the mirror's shimmer again
for i in (39,40,45,46): t0=SH[i]['t0']; t1=min(SH[i+1]['t0'],we(24,3)+.1) if i==46 else SH[i+1]['t0']; place(amb,lap(int((t1-t0)*SR)),t0,.35)   # the black water in the hole, until it "went still"
place(sfx,lp(splash(),600),wt(22,7)+.15,.25)                                       # the winter he was six: muffled, far away
place(sfx,slide(1.0),wt(22,17)-.05,.35); place(sfx,CLOTH[3]*.8,wt(22,17),.3,.3)   # the cloth slides off his mirror
place(sfx,lp(shimmer(2.0),900),wt(22,17)+.7,.6)                                    # and it is empty
place(sfx,lp(shimmer(1.4),900),SH[43]['t0']-.05,.4)                                # Bea's mirror, empty too
place(sfx,snowstep()*.7,BE[23]['start']+.05,.3); place(sfx,lp(rs.randn(int(.12*SR)),200)*env(int(.12*SR),.005,.05),BE[23]['start']+.1,.3)   # he drops to his knees
place(sfx,CLOTH[1]*.6,wt(24,8)-.1,.3); place(sfx,shimmer(1.4),wt(24,8),.45)       # a small cold hand finds his: the mirrors hear each other
place(sfx,lp(shimmer(1.6),2000),we(25,2)+.08,.4)                                   # "There you are."
place(sfx,slide(.5),wt(26,5)-.35,.3); place(sfx,CLOTH[0]*.7,wt(26,5)-.3,.3)       # Mom draws the cloth over Bea's mirror
for tt in np.arange(SH[50]['t0']+.1,SH[51]['t0']-.2,.7): place(sfx,glide(.7),tt,.4,-.1); place(sfx,glide(.7),tt+.12,.3,.15)   # two skaters
place(sfx,lp(shimmer(2.2),900),SH[51]['t0']+.1,.5)                                 # the empty mirror, both of them in front of it
# this story's sounds are synthesized and quieter than the template's recorded samples: bus gains matched to episode 3's
# "effects between lines" (tools/match_episode.py)
FX_GAIN=float(os.environ.get('FX_GAIN',4.0)); AMB_GAIN=float(os.environ.get('AMB_GAIN',6.0))
sfx*=FX_GAIN; amb*=AMB_GAIN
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
out=V+sfx*(.42*.32*np.clip(gate*1.2,0,1))[:,None]
import os
if os.environ.get('STEMS'): sf.write('audio/mix_sfx.wav',(sfx*(.42*.32*np.clip(gate*1.2,0,1))[:,None]).astype(np.float32),SR,subtype='FLOAT'); sf.write('audio/mix_vo.wav',V.astype(np.float32),SR,subtype='FLOAT')   # stems for checks   # effects level matched to episode 3 by tools/match_episode.py ("effects between lines")
# short fade at the very end, tiny fade-in at start
endi=int((D-.45)*SR); out[endi:]*=np.linspace(1,0,len(out)-endi)[:,None]**6; out[:int(.03*SR)]*=np.linspace(0,1,int(.03*SR))[:,None]
out/=max(1e-6,np.abs(out).max())/.96
sf.write('audio/mix_raw.wav',out.astype(np.float32),SR,subtype='FLOAT')
for name,x in (('sfx',sfx),): print(name,'rms dB',round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1))
print('written',D)
