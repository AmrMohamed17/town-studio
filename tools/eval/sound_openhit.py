import numpy as np,soundfile as sf,sys
from scipy.signal import butter,sosfilt
for f in sys.argv[1:]:
    x,sr=sf.read(f); M=x.mean(1); L=sosfilt(butter(4,120/(sr/2),'low',output='sos'),M); H=sosfilt(butter(4,4000/(sr/2),'high',output='sos'),M)
    w=int(.5*sr); n=len(M)//w
    lw=10*np.log10(np.mean(L[:n*w].reshape(n,w)**2,1)+1e-12); hw=10*np.log10(np.mean(H[:n*w].reshape(n,w)**2,1)+1e-12); fw=10*np.log10(np.mean(M[:n*w].reshape(n,w)**2,1)+1e-12)
    print(f.split('/')[-1],'low<120 first 0.5s vs median',round(lw[0]-np.median(lw),1),'| hi>4k first 0.5s vs median',round(hw[0]-np.median(hw),1),'| full first 0.5 vs med',round(fw[0]-np.median(fw),1),'| low 0.5-1.0',round(lw[1]-np.median(lw),1),'| max low window at',np.argmax(lw)*.5,'s',round(lw.max()-np.median(lw),1))
