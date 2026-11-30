# Usage: python measure.py <video.mp4> [timeline.json] [vo.wav]
# Objective checks used by the evaluator on every draft:
#  - length, loudness (LUFS / true peak), black frames, cut count and average shot length
#  - per-line speech clarity level (1-4 kHz) vs the median line, and bass masking (<150 Hz) under each line
#  - caption onset vs real voice onset (needs vo.wav), silences between lines
import sys,json,subprocess,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
v=sys.argv[1]; tl=sys.argv[2] if len(sys.argv)>2 else 'timeline.json'; vo=sys.argv[3] if len(sys.argv)>3 else 'audio/vo.wav'
run=lambda c: subprocess.run(c,capture_output=True,text=True)
dur=float(run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',v]).stdout)
ln=run(['ffmpeg','-hide_banner','-i',v,'-af','loudnorm=print_format=summary','-f','null','-']).stderr
I=re.search(r'Input Integrated:\s+(\S+)',ln).group(1); TP=re.search(r'Input True Peak:\s+(\S+)',ln).group(1)
sc=run(['ffmpeg','-i',v,'-vf',"select='gt(scene,0.3)',showinfo",'-an','-f','null','-']).stderr; cuts=len(re.findall('pts_time',sc))
bd=run(['ffmpeg','-i',v,'-vf','blackdetect=d=0.1:pix_th=0.06','-an','-f','null','-']).stderr; blacks=re.findall(r'black_start:(\S+) black_end:(\S+)',bd)
print(f"duration {dur:.2f}s | loudness {I} LUFS, true peak {TP} dBTP | cuts {cuts}, avg shot {dur/(cuts+1):.2f}s | black spans {blacks}")
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64); sr=48000
T=json.load(open(tl)); B=[b for b in T['beats'] if b.get('words')]
band=sosfilt(butter(4,[1000/24000,4000/24000],'band',output='sos'),a); low=sosfilt(butter(4,150/24000,'low',output='sos'),a)
db=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9)
L={b['i']:(db(band[int(b['words'][0][1]*sr):int(b['words'][-1][2]*sr)]),db(low[int(b['words'][0][1]*sr):int(b['words'][-1][2]*sr)])) for b in B}
mb=np.median([x[0] for x in L.values()]); ml=np.median([x[1]-x[0] for x in L.values()])
print('lines >4 dB from median clarity level:',[(i,round(x[0]-mb,1)) for i,x in L.items() if abs(x[0]-mb)>4] or 'none')
print('lines with bass >5 dB above the typical line:',[(i,round(x[1]-x[0]-ml,1)) for i,x in L.items() if x[1]-x[0]-ml>5] or 'none')
try:
    w,s2=sf.read(vo); w=w if w.ndim==1 else w.mean(1); h=s2//200; n=len(w)//h; e=np.sqrt(np.mean(w[:n*h].reshape(n,h)**2,1)+1e-12); lo=e<e.max()*10**(-36/20)
    early=[]
    for b in B:
        t=b['words'][0][1]; k=int(t*200)
        j=k
        while j<n and lo[j]: j+=1
        if (j-k)/200>.12: early.append((b['i'],round((j-k)/200,2)))
    gaps=[]
    for x,y in zip(B,B[1:]):
        k0,k1=int(x['words'][-1][2]*200),int(y['words'][0][1]*200); r=best=0
        for k in range(max(0,k0-30),min(n,k1+30)): r=r+1 if lo[k] else 0; best=max(best,r)
        gaps.append(best/200)
    print('captions starting >0.12s before the voice:',early or 'none')
    print(f'silence between lines: min {min(gaps):.2f}s median {np.median(gaps):.2f}s max {max(gaps):.2f}s; under 0.18s: {sum(g<.18 for g in gaps)}')
except Exception as ex: print('vo checks skipped:',ex)
