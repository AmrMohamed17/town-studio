import numpy as np,soundfile as sf,sys
from scipy.signal import butter,sosfilt
db=lambda z:10*np.log10(np.mean(z**2)+1e-12)
for f in sys.argv[1:]:
    x,sr=sf.read(f); M=x.mean(1) if x.ndim>1 else x; t=db(M); o=[f.split('/')[-2][-8:]+'/'+f.split('/')[-1],sr]
    for a,b in [(60,250),(250,1000),(1000,4000),(4000,8000),(8000,11500)]:
        if b<sr/2: o+=[f'{a}-{b}',round(db(sosfilt(butter(4,[a/(sr/2),b/(sr/2)],'band',output='sos'),M))-t,1)]
    print(*o)
