"""Record one whole take of The Silent Call with the designed voice (deep Irish).
Usage: python record.py out.wav   (the Gemini key comes from the network secret)."""
import json, urllib.request, sys, base64, subprocess, pathlib
VOICE = "voice_1fo8uomyzdr8"
TEXT = pathlib.Path(__file__).resolve().parents[2].joinpath("scripts/ours/ep06_silent_call.txt").read_text().replace("\n", " ")
STYLE = ("Fast-paced, minimal pauses: a brisk, gripping true-crime narrator, about three words per second. "
         "A hint of a knowing smile on the hook. Emphasize the clues. Give each suspect's quoted line a little character. "
         "Slow down slightly only for 'Pause the video. Who did it?' and for the final reveal 'One day early.' "
         "The last line is a dry joke.")
body = {"model": "gemini-3.8-flash-tts",
        "input": [{"type": "user_input", "content": [{"type": "text", "text": TEXT,
                   "annotations": [{"type": "speech_metadata", "style": STYLE}]}]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": VOICE}]}}
r = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions",
                           data=json.dumps(body).encode(),
                           headers={"x-goog-api-key": "-", "Content-Type": "application/json"})
d = json.loads(urllib.request.urlopen(r, timeout=900).read())
raw = b"".join(base64.b64decode(c["data"]) for s in d.get("steps", []) if s.get("type") == "model_output"
               for c in s.get("content", []) if c.get("type") == "audio")
out = sys.argv[1]
open(out + ".raw", "wb").write(raw)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1",
                "-i", out + ".raw", out], check=True)
pathlib.Path(out + ".raw").unlink()
print(out, len(raw) / 48000, "s")
