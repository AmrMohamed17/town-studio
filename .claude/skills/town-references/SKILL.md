---
name: town-references
description: Analyse a batch of viral reference reels ("In this town..." blocky-3D story genre) with four specialist analyst subagents - animation, pacing, sound, and script (hook and plot twist) - and distil the results into notes/playbook.md for future episodes. Use when the user sends new reference videos or links.
---

# Analyse new references

1. Download: `tools/refs/download.sh refs/batchNN <url> ...` (yt-dlp; Instagram rate-limits anonymous downloads, so retry failed ones after a minute; never commit the videos). Append each reel's id, channel, likes/views, caption and URL to `notes/refs/index.jsonl`.
2. Pre-process once, so the analysts don't each redo it (saves tokens):
   - `python tools/refs/transcribe.py refs/batchNN/*.mp4` (word timings + transcripts).
   - Contact sheets: `ffmpeg -i rNN.mp4 -vf "fps=48/<dur>,scale=200:-2,tile=8x6" -frames:v 1 rNN_sheet.jpg`.
   - Cut lists: `ffmpeg -i rNN.mp4 -vf "select='gt(scene,0.3)',showinfo" -an -f null - 2>&1 | grep pts_time`.
   - Optional Gemini breakdown: `python3 -I tools/refs/analyze_video.py <key> rNN.mp4 rNN.analysis.md tools/refs/reference_prompt.txt`.
3. Spawn four analyst subagents in parallel (general-purpose, background), each with the file list above and one brief:
   - **Animation & visuals:** character construction and face swaps, body acting (walks, gestures, reactions), camera moves and angles, framing (subject size in frame), set dressing, lighting per act, particles/effects, transitions; what our engine (`src/engine/*`) is missing and how to build it.
   - **Pacing & editing:** shot length distribution, cut placement vs words/clauses, words and syllables per second by quarter, pause distribution (comma, sentence, act changes), time per story phase, where the reveal lands (% of runtime), slow-downs and speed-ups.
   - **Sound:** voice type and delivery, music (genre, level vs voice, changes), SFX list with timing relative to picture, silences and stingers, loudness and ducking; what our `audio/mix.py` should copy.
   - **Script, hook & twist:** first sentence and why it hooks, the town rule, example structure, when the protagonist's problem arrives, clue planting and payoff, the twist mechanism and wording, ending/loop/fourth wall, sentence length and vocabulary, retention devices. Produce a reusable story template plus 10 original premise ideas that do not copy any reference.
   Each analyst returns concrete numbers with timestamps and a ranked list of "rules to adopt".
4. Merge their reports yourself into `notes/playbook.md` (keep it short: rules with numbers, not essays), keep the raw reports in `notes/refs/batchNN/` (text only), and update `notes/RUBRIC.md` only if the evidence clearly says a weight is wrong. Commit and push.
