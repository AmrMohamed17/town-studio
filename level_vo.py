import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
a,sr=sf.read('audio/vo.wav'); T=json.load(open('timeline.json')); LEGACY='build' not in json.load(open('narration2.json'))
band=sosfilt(butter(4,[1000/(sr/2),4000/(sr/2)],'band',output='sos'),a)
rms=lambda x:np.sqrt(np.mean(x**2))+1e-9
L=[(b,rms(band[int(b['words'][0][1]*sr):int(b['words'][-1][2]*sr)])) for b in T['beats'] if b['words']]
med=np.median([v for _,v in L]); g=np.ones(len(a)); r=int(.02*sr)
for b,v in L:
    tgt=med*(10**(-2.5/20) if LEGACY and b['i']==39 else 1); gain=np.clip(tgt/v,10**(-6/20),10**(12/20))
    i0=max(0,int((b['words'][0][1]-.06)*sr)); i1=min(len(a),int((b['words'][-1][2]+.12)*sr))
    g[i0:i1]=gain
# smooth gain transitions (20 ms)
k=np.ones(r)/r; g=np.convolve(g,k,'same')
out=a*g
# brighten the two key ending lines (+6 dB shelf above 4 kHz)
from scipy.signal import butter as _b2
_hs=sosfilt(_b2(2,4000/(sr/2),'high',output='sos'),out)
for b in T['beats']:
    if LEGACY and b['i'] in (53,54) and b['words']:
        i0=int((b['words'][0][1]-.05)*sr); i1=int((b['words'][-1][2]+.1)*sr); w=np.ones(i1-i0); r2=int(.02*sr); w[:r2]=np.linspace(0,1,r2); w[-r2:]=np.linspace(1,0,r2)
        out[i0:i1]+=_hs[i0:i1]*w*1.0
out/=np.abs(out).max()/.9; sf.write('audio/vo.wav',out,sr)
band=sosfilt(butter(4,[1000/(sr/2),4000/(sr/2)],'band',output='sos'),out); db=lambda x:20*np.log10(rms(x))
L2={b['i']:db(band[int(b['words'][0][1]*sr):int(b['words'][-1][2]*sr)]) for b,_ in L}; m2=np.median(list(L2.values()))
print('after leveling, lines >3 dB off:',[(i,round(v-m2,1)) for i,v in L2.items() if abs(v-m2)>3])
