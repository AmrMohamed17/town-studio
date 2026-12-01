# ElevenLabs narration: python tts_el.py <out.wav> [voice_id] [model]
# Reads narration2.json; each beat may carry "tts" (text to speak, with v3 audio tags like [emotional]) instead of "text".
# The API key is injected by the network proxy for api.elevenlabs.io (never stored in the repo).
import json, sys, urllib.request, subprocess, os
out = sys.argv[1]; voice = sys.argv[2] if len(sys.argv) > 2 else 'iP95p4xoKVk53GoZ742B'; model = sys.argv[3] if len(sys.argv) > 3 else 'eleven_v3'
N = json.load(open('narration2.json')); cfg = N.get('elevenlabs', {})
text = ' '.join(b.get('tts', b['text']) for b in N['beats'] if b['text'])
body = {"text": text, "model_id": model, "voice_settings": cfg.get('voice_settings', {"stability": .5, "similarity_boost": .75})}
print(len(text), 'characters')
r = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128', data=json.dumps(body).encode(), headers={'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'proxy-injected'), 'Content-Type': 'application/json'})
try: mp3 = urllib.request.urlopen(r, timeout=600).read()
except urllib.error.HTTPError as e: print('HTTP', e.code, e.read()[:400]); sys.exit(1)
open(out + '.mp3', 'wb').write(mp3); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', out + '.mp3', '-ac', '1', '-ar', '44100', out], check=True); print('ok', out)
