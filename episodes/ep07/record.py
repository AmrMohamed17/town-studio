"""Record The Locked Door by request group: python record2.py A takes2/  (A = narrator first half, E = pause and reveal, B/C/D = characters).
Each beat is its own chunk with its own style; 'name' and 'base+ ...' expand from narration.json. Writes <out>/<req>.wav."""
import json, urllib.request, urllib.parse, sys, base64, subprocess, pathlib, os
H = pathlib.Path(__file__).parent; N = json.load(open(H / "narration.json"))
def style(s):
    if s == "name": return N["base"] + " " + N["name"]
    if s == "base": return N["base"]
    return s.replace("base+", N["base"])
req, out = sys.argv[1], pathlib.Path(sys.argv[2]); out.mkdir(exist_ok=True)
bs = [b for b in N["beats"] if b["req"] == req]
body = {"model": "gemini-3.8-flash-tts",
        "input": [{"type": "user_input", "content": [{"type": "text", "text": b["text"],
                   "annotations": [{"type": "speech_metadata", "style": style(b["style"])}]} for b in bs]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": N["voices"][bs[0]["sp"]]}]}}
KF = os.environ.get("KEYFILE")   # optional: a key file outside the repo; its key goes in the URL
r = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions" + ("?key=" + urllib.parse.quote(open(KF).read().strip()) if KF else ""), data=json.dumps(body).encode(),
                           headers={"x-goog-api-key": "-", "Content-Type": "application/json"})
try: d = json.loads(urllib.request.urlopen(r, timeout=900).read())
except urllib.error.HTTPError as e: print(req, "HTTP", e.code, e.read().decode()[:300]); sys.exit(1)
raw = b"".join(base64.b64decode(c["data"]) for s in d.get("steps", []) if s.get("type") == "model_output"
               for c in s.get("content", []) if c.get("type") == "audio")
w = out / f"{req}.wav"; (out / f"{req}.raw").write_bytes(raw)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", str(out / f"{req}.raw"), str(w)], check=True)
(out / f"{req}.raw").unlink(); print(w, round(len(raw) / 48000, 2), "s")
