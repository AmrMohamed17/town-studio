# Usage: python rhythm.py <a.words.json> [<b.words.json> ...]
# Narration rhythm stats from word timings (use transcribe.py on references AND on our draft):
# gaps at commas and sentence ends, share of very short/long sentence gaps, per-sentence speed, syllables/s by quarter.
import json,re,sys,numpy as np
def syl(w):
    w=re.sub(r"[^a-z]",'',w.lower())
    if not w: return 1
    n=len(re.findall(r'[aeiouy]+',w))
    if w.endswith('e') and n>1 and not w.endswith('le'): n-=1
    return max(1,n)
q=lambda x:'%.2f [%.2f-%.2f] max %.2f'%(np.median(x),np.percentile(x,25),np.percentile(x,75),np.max(x)) if len(x) else '-'
for f in sys.argv[1:]:
    W=[w for w in json.load(open(f)) if w[0]]; gc,gs,sents,cur=[],[],[],[]
    for i,w in enumerate(W):
        cur.append(w); end=re.search(r'[.?!]["\']?$',w[0]) is not None
        if i<len(W)-1:
            g=max(0,W[i+1][1]-w[2])
            if end: gs.append(g)
            elif re.search(r'[,;:\-]$',w[0]): gc.append(g)
        if end or i==len(W)-1: sents.append(cur); cur=[]
    sr=np.array([sum(syl(w[0]) for w in s)/(s[-1][2]-s[0][1]) for s in sents if len(s)>=4 and s[-1][2]-s[0][1]>.3])
    D=W[-1][2]; qs=[sum(syl(w[0]) for w in W if k*D/4<=w[1]<(k+1)*D/4)/(D/4) for k in range(4)]
    gs=np.array(gs); sp=sum(w[2]-w[1] for w in W)
    print(f"{f}\n  comma gap {q(gc)}\n  sentence gap {q(gs)}  (<0.12s: {100*np.mean(gs<.12):.0f}%, >0.8s: {100*np.mean(gs>.8):.0f}%)\n  sentence syl/s median {np.median(sr):.2f} CV {sr.std()/sr.mean():.2f}\n  syl/s by quarter {' / '.join('%.2f'%x for x in qs)}\n  pause share {100*(1-sp/(D-W[0][1])):.0f}%  words/s {len(W)/D:.2f}")
