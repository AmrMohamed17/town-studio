# Episode 7 "The Locked Door" mix: episode 6's voice chain, levels and ducking; since v3 (the user, 2026-12-08: Zelva-style) a low
# suspense music bed runs under the whole video, ducked under the voice and dropped (never silent) in the countdown.
# Real recorded effects for every named object (audio/sfx/ep07/, CC0, credits in CREDITS.md): the grandfather clock striking midnight,
# fists on the door under the shout, running feet, keys, the door kicked in, pills, the key turning, snoring, a necklace, the police
# camera, sirens, rain on the window, wind in the hall, real impacts and stings on the reveals, the clock and a heartbeat through
# the 5-second countdown. The shout is pushed (gain, drive, presence, hall reverb); slams sit in pauses, never on words.
# usage: .venv/bin/python audio/mix_ep07.py -> audio/mix_raw.wav ; then TP=-2.2 bash audio/norm.sh audio/mix_raw.wav public/ep07_mix.wav
import json,glob,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt,resample_poly
SR=48000; TL=json.load(open('src/episodes/ep07/timeline.json')); D=TL['duration']; N=int(D*SR); BE=TL['beats']
SH=json.load(open('episodes/ep07/shots.json')); rs=np.random.RandomState(7)
wt=lambda b,w: BE[b]['words'][w][1]; we=lambda b,w: BE[b]['words'][w][2]; bs=lambda b: BE[b]['start']; be=lambda b: BE[b]['end']
def lp(x,f): return sosfilt(butter(2,f/(SR/2),'low',output='sos'),x)
def hp(x,f): return sosfilt(butter(2,f/(SR/2),'high',output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
_C={}
def R(name,off=0.0,dur=None,fade=.04):
    """a real recording from audio/sfx/ep07, mono, peak 1, trimmed [off, off+dur] with short fades"""
    if name not in _C:
        x,sr=sf.read(f'audio/sfx/ep07/{name}.mp3'); x=x.mean(1) if x.ndim>1 else x
        if sr!=SR: x=resample_poly(x,SR,sr)
        _C[name]=x/max(1e-9,np.abs(x).max())
    x=_C[name][int(off*SR):]; x=x[:int(dur*SR)] if dur else x; x=x.copy(); n=len(x); f=int(fade*SR)
    if f>0 and n>2*f: x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    return x
def smp(pat):
    out=[]
    for f in sorted(glob.glob('audio/sfx/'+pat)):
        x,sr=sf.read(f); x=x.mean(1) if x.ndim>1 else x
        out.append((resample_poly(x,SR,sr) if sr!=SR else x).astype(np.float64))
    return out
FS_WOOD=smp('footstep_wood_*.ogg'); CLOTH=smp('cloth*.ogg'); CREAK=smp('creak*.ogg')
def place(buf,x,t,g=1.0,pan=0.0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    if i>=len(buf): return
    x=x[:len(buf)-i]; buf[i:i+len(x),0]+=x*g*(1-max(0,pan)); buf[i:i+len(x),1]+=x*g*(1+min(0,pan))
ir_t=np.arange(int(2.6*SR))/SR; IR=np.stack([rs.randn(len(ir_t))*np.exp(-ir_t/.75),rs.randn(len(ir_t))*np.exp(-ir_t/.75)],1)*.02
def reverb(st,wet=.35): w=np.stack([fftconvolve(st[:,0],IR[:,0])[:len(st)],fftconvolve(st[:,1],IR[:,1])[:len(st)]],1); return st*(1-wet*.3)+w*wet
def riser(dur=1.2): n=int(dur*SR); tt=np.arange(n)/SR; return bp(rs.randn(n),800,6000)*(tt/dur)**2
def sub(dur=2.0,f0=48): n=int(dur*SR); tt=np.arange(n)/SR; fr=f0*(1+.8*np.exp(-tt/.08)); return hp(np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-tt/.6),30)*np.minimum(1,tt/.004)
def kaching():
    x=np.zeros(int(1.2*SR)); tt=np.arange(len(x))/SR
    for k_,(f_,d_) in enumerate(((2093,.5),(2637,.6),(3136,.7))): i_=int(k_*.05*SR); x[i_:]+=np.sin(2*np.pi*f_*tt[:len(x)-i_])*np.exp(-tt[:len(x)-i_]/d_)*.3
    return x
WH=lambda: R(['whoosh_1','whoosh_4'][rs.randint(2)])
sfx=np.zeros((N,2)); amb=np.zeros((N,2))

# ===== hook =====
place(sfx,R('thunder_1',1.5,5.0,.3),0.0,.55)                                   # far thunder under the first line
place(sfx,R('lock_0'),we(0,3)-.15,.5,.3)                                       # the key in the lock ("locked")
place(sfx,R('boom_2',0,4.5,.05),be(1)+.03,.75); place(sfx,sub(2.2),be(1)+.03,.6)   # after "still murdered."
place(sfx,WH(),bs(2)-.3,.35); place(sfx,R('shutter_2',.15),bs(2)+.05,.35)     # into the lineup

# ===== 3: the house, the burglary years ago =====
place(sfx,R('owl_1',1.9,3.0),bs(3)+.1,.3,-.4)
place(sfx,WH(),wt(3,10)-.3,.3)                                                 # into the memory
place(sfx,R('floorcreak_3',.2,1.2),wt(3,11)-.05,.55,.2); place(sfx,R('floorcreak_3',1.4,1.1),wt(3,17)+.1,.45,-.2)   # he creeps
place(sfx,R('jewel_0',.4,1.6),wt(3,19)-.1,.7)                                  # "Her jewels,"
if FS_WOOD: place(sfx,FS_WOOD[1],wt(3,21)+.05,.4); place(sfx,FS_WOOD[3],wt(3,21)+.45,.35)   # "her TV," (heavy steps)
if CLOTH: place(sfx,CLOTH[0],wt(3,23)+.05,.7); place(sfx,CLOTH[2 % len(CLOTH)],wt(3,25)+.1,.6)   # "the sheets off her bed"
place(sfx,R('snore_1',3.9,2.6,.3),wt(3,29)-.4,.85)                              # "and she never woke up." (she snores on)

# ===== 4: pills, the lock =====
place(sfx,R('pills_1'),wt(4,5)-.05,.6)                                         # "two sleeping pills"
place(sfx,R('lock_0'),wt(4,10)-.35,.75); place(sfx,R('syringe_0'),wt(4,10)+.05,.3)   # she turns the key: "locks her door."

# ===== 5-6: midnight, the shout =====
place(sfx,R('chime_1',13.25,3.25,.05),bs(5)-.1,.55,.2)                         # the clock strikes twelve
place(sfx,R('wind_2',3,4,.6),bs(5)+.4,.25)
place(sfx,hp(R('bang_3',.3,1.6),160),bs(6)-.25,.6,-.15); place(sfx,hp(R('bang_0'),160),bs(6)+.95,.45,-.15)   # fists on her door under the shout (lean: the shout cuts through)

# ===== 7-8: the maid runs, the door is kicked in, the doorway =====
place(sfx,R('run_0',.1,1.5),bs(7)-.05,.65); place(sfx,R('keys_0',.15,1.3),wt(7,3),.6)   # she runs with her keys
place(sfx,R('keys_3',.1,1.2),wt(7,7)-.1,.55); place(sfx,R('keys_3',.3,.9),wt(7,8),.35)   # "Useless." (keys fumbling; the lock rattles inside)
K1=we(7,19)+.03
place(sfx,R('doorbreak_0',0,.9),K1,1.0); place(sfx,R('kick_0',0,.9),K1,.95); place(sfx,sub(1.1,55),K1,.7); place(sfx,R('boom_0',0,1.2),K1+.01,.45)   # the door bursts open (in the pause)
place(sfx,R('gasp_1'),we(7,28)+.05,.35,.3)                                     # the maid gasps in the doorway
place(sfx,R('heart_2',0,.7),be(7)+.35,.5)                                      # one heartbeat in the silence before "She's gone."

# ===== 9-10: police =====
place(sfx,R('siren_0',0,4.0,.4),bs(9)-.6,.45,-.3)
fl=wt(9,4); place(sfx,R('shutter_2',.15),fl-.05,.75); place(sfx,R('shutter_2',.15),fl+.9,.55)   # the camera (the picture flashes at "needle")
place(sfx,R('boom_0',0,3.0),be(9)+.03,.55)                                     # after "Still bleeding."
place(sfx,WH(),bs(10)-.3,.35)

# ===== 11-19: the suspects: a whoosh into each name, a mugshot shutter and a hit on it =====
for b in (11,14,17): place(sfx,WH(),bs(b)-.45,.4); place(sfx,R('shutter_2',.15),bs(b)-.08,.5); place(sfx,sub(1.0,70),bs(b)-.05,.35)
place(sfx,kaching(),be(12)+.05,.25)                                            # "gets all her money."
place(sfx,R('keys_3',.1,1.0),wt(15,4)-.1,.6)                                   # "the only other key."
place(sfx,R('syringe_0'),wt(18,1)+.05,.5); place(sfx,R('syringe_0'),wt(18,1)+.35,.35)   # "needles." (a click)

# ===== 20: the challenge and the 5-second countdown: the clock and a heartbeat, louder and faster =====
place(sfx,R('boom_2',0,3.0,.05),we(20,2)+.03,.55)                              # after "Who killed her?"
CD0=be(20)+.15; CD1=bs(21)
for i in range(3):   # 3 2 1, .8 s each
    t=CD0+.8*i; place(sfx,R('tick_3',.0,.5),t,.8+.1*i); place(sfx,R('tick_3',1.0,.4),t+.4,.55+.08*i)
    place(sfx,R('heart_2',0,.6),t+.2,.6+.12*i)
place(sfx,riser(1.5),CD1-1.5,.3); place(sfx,R('boom_4',0,3.5,.05),CD1-.02,.6)   # the answer begins

# ===== 21-22: the answer =====
place(sfx,R('lock_0'),wt(21,8)-.2,.45)                                         # "while it was locked."
place(sfx,R('snore_1',7.0,2.2,.3),wt(21,13)-.2,.7)                             # "asleep."
place(sfx,WH(),bs(22)-.3,.3); CLOTH and place(sfx,CLOTH[1 % len(CLOTH)],wt(22,7)+.1,.55)   # the burglar and the sheets again
GAP=be(22)
place(sfx,R('boom_0',0,3.0),GAP+.04,.7); place(sfx,sub(2.0,46),GAP+.04,.55)    # "does not scream." - the floor drops

# ===== 23-26: the confession =====
place(sfx,R('sting_0',.1,3.4),be(23)+.03,.7); place(sfx,WH(),wt(23,2)-.2,.35)  # "That shout was mine." - he turns
K2=we(24,3)+.03
place(sfx,R('doorbreak_0'),K2,.9); place(sfx,R('kick_0',0,1.2),K2,.6)          # "I kicked the door." (in the pause)
if FS_WOOD:
    tt=wt(24,4)
    for k in range(4): place(sfx,FS_WOOD[k % len(FS_WOOD)],tt,.4,(.15 if k%2 else -.15)); tt+=.42   # he reaches her first
place(sfx,R('syringe_0'),wt(24,15)+.02,.6)                                     # "I used the needle."
place(sfx,R('boom_2',0,3.0,.05),be(24)+.03,.65)
place(sfx,R('jewel_0',.4,1.8),wt(25,7)-.1,.75)                                 # "So I took everything." (her pearls)
place(sfx,R('sting_3',0,3.4),be(25)+.02,.45)
place(sfx,R('boom_4',0,4.0,.05),be(26)+.06,.7); place(sfx,R('chime_1',13.25,3.0,.3),be(26)+.25,.45)   # the end: one last strike of the clock

# a whoosh on some cuts
for x in SH[1:]:
    if rs.rand()<.4: place(sfx,WH(),x['t0']-.12,.12,rs.uniform(-.4,.4))

# ===== ambience by set =====
CRICK='audio/sfx/oga_crickets_1.wav'
def bedL(path,n,off=0):
    x,_s=sf.read(path); x=x.mean(1) if x.ndim>1 else x
    if _s!=SR: x=resample_poly(x,SR,_s)
    x=x/max(1e-9,np.abs(x).max()); return np.resize(np.roll(x,-off),n)
RAIN0=R('rain_0',fade=0); RAIN2=R('rain_2',fade=0); WIND=R('wind_2',fade=0); TICK=R('tick_3',fade=0)
for i,x in enumerate(SH):
    t0=max(0,x['t0']); t1=SH[i+1]['t0'] if i+1<len(SH) else D; n=int((t1-t0)*SR)
    if n<=0: continue
    f=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/(.12*SR)); o=int(t0*SR)
    if x['set']=='manor': place(amb,bedL(CRICK,n,o)*f,t0,.18); place(amb,np.resize(np.roll(WIND,-o),n)*f,t0,.12)
    elif x['set']=='bed': place(amb,np.resize(np.roll(RAIN0,-o),n)*f,t0,.16)
    elif x['set']=='hall':
        place(amb,np.resize(np.roll(WIND,-o),n)*f,t0,.07)
        if not (CD0-.1<t0<CD1): place(amb,np.resize(np.roll(TICK,-o),n)*f,t0,.22)   # the grandfather clock
    elif x['set']=='interview': place(amb,np.resize(np.roll(RAIN2,-o),n)*f,t0,.14)
    else: place(amb,(lp(rs.randn(n),200)*.6+np.sin(2*np.pi*120*np.arange(n)/SR)*.05)*f,t0,.05)   # the lineup room hum
sfx+=amb; sfx=reverb(sfx,.18)

# ===== voice: episode 6's chain, plus the shout pushed forward =====
vo,sr=sf.read('episodes/ep07/vo.wav'); vo=vo.mean(1) if vo.ndim>1 else vo
if sr!=SR: vo=resample_poly(vo,SR,sr)
vo=vo[:N] if len(vo)>=N else np.pad(vo,(0,N-len(vo))); vo=hp(vo,80); vo=vo+hp(vo,7500)*0.33
a,b=int((bs(6)-.05)*SR),int((be(6)+.12)*SR); sh=vo[a:b].copy()
sh=sh+bp(sh,2000,4500)*1.2                                                      # presence
sh=np.tanh(sh/np.abs(sh).max()*1.8)*np.abs(sh).max()*1.15                      # drive: a strained, raw shout
w=np.ones(b-a); fw=int(.04*SR); w[:fw]=np.linspace(0,1,fw); w[-fw:]=np.linspace(1,0,fw)
vo[a:b]=vo[a:b]*(1-w)+sh*w
def follow(x,att,rel):
    hop=480; n=len(x)//hop; e=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)+1e-12) for i in range(n)]); y=np.zeros(n); a_=np.exp(-hop/SR/att); r_=np.exp(-hop/SR/rel); v=0
    for i in range(n): v=a_*v+(1-a_)*e[i] if e[i]>v else r_*v+(1-r_)*e[i]; y[i]=v
    return np.interp(np.arange(len(x)),np.arange(n)*hop,y)
ev=follow(vo,.01,.15); thr=.06; g=np.where(ev>thr,(thr/np.maximum(ev,1e-6))**(1-1/3),1.0); vo=vo*g; vo=vo/np.abs(vo).max()*.8
gsh=np.ones(N); gsh[a:b]=1+.2*w
def lift(t0,t1,gain):   # raise one line after the compressor, with 40 ms ramps
    i0,i1=int(t0*SR),int(t1*SR); m=np.ones(i1-i0); f_=int(.04*SR); m[:f_]=np.linspace(0,1,f_); m[-f_:]=np.linspace(1,0,f_); gsh[i0:i1]=1+(gain-1)*m
lift(bs(8)-.08,be(8)+.12,1.15)                                                 # the whispered "She's gone." (+1.2 dB: a whisper reads loud in the 1-4 kHz band)
for b_ in (16,19): lift(bs(b_)-.06,be(b_)+.1,1.18)                             # the maid and the doctor (+1.5 dB)
vo=vo*gsh                                    # the shout sits above the narration after the compressor
V=np.stack([vo,vo],1)
shv=np.zeros((N,2)); shv[a:b]=np.stack([vo[a:b],vo[a:b]],1); V=V+(reverb(shv,1.0)-shv*.7)*.3   # the shout rings down the hall
# the ghost of the shout in the silence before "That shout was mine.": "Help!" far away
vf=follow(vo,.15,.4)
sduck=1-.85*np.clip(vf/.03,0,1); sfx=sfx*sduck[:,None]
# the music bed (CC0 strings): high-passed (lean low end), a little presence so phones hear it; ducked under the voice;
# dropped to half (not silent) through the countdown, back for the answer
mus,msr=sf.read('audio/sfx/ep07/music_strings.mp3'); mus=mus.mean(1) if mus.ndim>1 else mus; mus=resample_poly(mus,SR,msr) if msr!=SR else mus
mus=np.resize(mus,N); mus=hp(mus,70); mus=mus+bp(mus,350,3000)*.6; mus=mus/np.sqrt(np.mean(mus**2))
menv=np.ones(N); c0,c1=int((CD0-.1)*SR),int((CD1-.05)*SR); menv[c0:c1]=.5
fi=int(.5*SR); menv[:fi]*=np.linspace(.6,1,fi)
for b_ in (13,16,19): menv[int((bs(b_)-.1)*SR):int((be(b_)+.1)*SR)]*=.8   # the suspects' own voices
mus=mus*menv*(1-.45*np.clip(vf/.03,0,1))
vr=np.sqrt(np.mean(vo[np.abs(vo)>.02]**2)); MB=vr*10**(-15/20)   # the bed sits 15 dB under the speech
out=V+sfx*(.42*.32)+np.stack([mus,mus],1)*MB
endi=int((D-1.25)*SR); out[endi:]*=np.linspace(1,0,len(out)-endi)[:,None]**2
out/=max(1e-6,np.abs(out).max())/.96
sf.write('audio/mix_raw.wav',out.astype(np.float32),SR,subtype='FLOAT')
print('sfx rms dB',round(20*np.log10(np.sqrt(np.mean(sfx**2))+1e-9),1),'written',D)
