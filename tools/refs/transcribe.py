# Usage: python transcribe.py <video_or_audio> [<more> ...]
# Writes <name>.words.json ([[word,start,end],...]) and <name>.transcript.txt next to each input,
# and prints duration, word count and words per second. Same model and settings for references
# and our drafts, so the numbers are comparable.
import sys,json,subprocess,os,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=4)
for p in sys.argv[1:]:
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
    a=np.frombuffer(raw,dtype=np.float32)
    segs,_=m.transcribe(a,word_timestamps=True,vad_filter=True,beam_size=5)
    words=[]; lines=[]
    for s in segs:
        lines.append(f"[{s.start:6.1f}] {s.text.strip()}")
        words+=[[w.word.strip(),round(w.start,2),round(w.end,2)] for w in s.words]
    base=os.path.splitext(p)[0]
    json.dump(words,open(base+'.words.json','w')); open(base+'.transcript.txt','w').write('\n'.join(lines))
    dur=len(a)/16000; print(f"{os.path.basename(p)}: {dur:.1f}s, {len(words)} words, {len(words)/dur:.2f} w/s")
