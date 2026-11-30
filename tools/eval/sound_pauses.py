# audio-based pause detection: presence-band (1-4k) envelope dips >=10 dB below running speech level for >=0.2 s
import numpy as np,soundfile as sf,sys,json
from scipy.signal import butter,sosfilt
x,sr=sf.read(sys.argv[1]); M=x.mean(1); n=len(M)//(sr//100); h=sr//100
db=lambda p:10*np.log10(p+1e-12)
P=sosfilt(butter(4,[1000/(sr/2),4000/(sr/2)],'band',output='sos'),M)
pe=db(np.convolve(np.mean(P[:n*h].reshape(n,h)**2,1),np.ones(3)/3,'same')); fe=db(np.mean(M[:n*h].reshape(n,h)**2,1))
ref=np.array([np.percentile(pe[max(0,i-300):i+300],80) for i in range(0,n,10)]); ref=np.repeat(ref,10)[:n]
q=pe<ref-12; ps=[]; i=0
while i<n:
    if q[i]:
        j=i
        while j<n and q[j]: j+=1
        if j-i>=20: ps.append((i,j))
        i=j
    else: i+=1
sp=~q
spl=db(np.mean(10**(fe[sp]/10)))
D=n/100
out=dict(name=sys.argv[2],pauses_per_min=round(len(ps)/D*60,1),pause_share=round(sum(j-i for i,j in ps)/n,3),
 pause_len_med=round(float(np.median([(j-i)/100 for i,j in ps])),2) if ps else None,
 pause_bed_rel_speech_med=round(float(np.median([db(np.mean(10**(fe[i+3:j-3]/10)))-spl for i,j in ps if j-i>8])),1) if ps else None,
 n_pause_ge_0_6=sum(1 for i,j in ps if j-i>=60), long_pauses=[(round(i/100,1),round((j-i)/100,2),round(db(np.mean(10**(fe[i+3:j-3]/10)))-spl,1)) for i,j in ps if j-i>=60][:15])
print(json.dumps(out))
