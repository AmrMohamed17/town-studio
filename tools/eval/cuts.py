# Scene-cut detector tuned for dark blocky-3D reels (ffmpeg scene filter misses ~70% of cuts in dark scenes).
# Written by the pacing analyst on reference batch 2; ~10% false cuts (rain, lighting changes).
import re,sys,numpy as np,json,os
P=os.path.dirname(os.path.abspath(__file__))
def load(f):
    t=[];s=[]
    for line in open(f):
        m=re.search(r'pts_time:([\d.]+)',line)
        if m: t.append(float(m.group(1)))
        m=re.search(r'scene_score=([\d.]+)',line)
        if m: s.append(float(m.group(1)))
    return np.array(t),np.array(s)
def detect(t,s,hi=0.3,lo=0.12,ratio=5,mingap=0.3):
    c=[]
    for i in range(1,len(s)-1):
        if s[i]<lo: continue
        nb=np.r_[s[max(0,i-6):i],s[i+1:i+7]]
        med=np.median(nb)+0.01
        if s[i]>=hi and s[i]>=nb.max()*0.9 or (s[i]>=lo and s[i]>ratio*med and s[i]>=nb.max()):
            if c and t[i]-c[-1][0]<mingap:
                if s[i]>c[-1][1]: c[-1]=(t[i],s[i])
                continue
            c.append((t[i],s[i]))
    return c
out={}
for n in sys.argv[1:]:
    t,s=load(f'{P}/scores/{n}.txt'); c=detect(t,s)
    out[n]={'dur':float(t[-1]),'cuts':[round(x,3) for x,_ in c],'score':[round(y,3) for _,y in c]}
    print(n,len(c),'cuts dur',round(t[-1],1),'avg shot',round(t[-1]/(len(c)+1),2))
json.dump(out,open(f'{P}/cuts.json','w'))
