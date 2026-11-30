# Shadow Town pipeline: status (2026-11-18)

## Episode log
| # | Title | Length | Score | Notes |
|---|---|---|---|---|
| 1 | Shadow Town ("your shadow grows every time you lie") | 1:33 | 84.4% (round 7; pacing 90, story 89, sound 87, captions 91, characters 80, animation 77, environment 71) | Uploaded-ready. Final tweaks after round 7 not re-scored. Voice never checked by a human or AI end to end. |

Episode 1 source files currently sit at the repo root (narration2.json, timeline.json, audio/narr2_c.wav, audio/vo.wav, public/mix.wav). Before starting episode 2, copy them into `episodes/ep01/`.

## Delivered
- Episode 1 "Shadow Town": out/shadow_town_final_v8_1080x1920.mp4 (1:33, 1080x1920, -14.3 LUFS). Evaluator score 84.4% vs the viral references (pacing 90).

## How to rebuild episode 1
1. Narration: `python build_vo2.py c 1.07` (uses audio/narr2_c.wav take + audio/align2_c.json), then `python level_vo.py`, then `cp timeline.json src/timeline.json`.
2. Mix: `python audio/mix.py` then `audio/norm.sh audio/mix_raw.wav public/mix.wav`.
3. Video: `npx remotion render src/index.ts Film out/final.mp4 --props='{"audio":"mix.wav"}' --concurrency=4 --crf=18` (about 30 min). Half-res preview: composition FilmSmall (about 9 min).
4. Quick shot check: `node tools/sheet.cjs 0.5 0 99` -> out/sheet_0_0.5.jpg.
Python deps: faster-whisper, numpy, scipy, soundfile. TTS + analysis need a Gemini API key (not stored here).

## Decisions from the user
- Storage: private GitHub repo AmrMohamed17/town-studio (created and pushed).
- Quality bar: each video >= 85% and higher than the previous one.
- Cadence: the user starts each video.
- Visuals: allowed to switch to free CC0 Roblox-style 3D asset packs.
- Process: 4 analyst subagents (animation, pacing, sound, script with hook and twist) on 10 more viral references, then evaluate each new video until it passes. Spend tokens freely on the first videos, then cut usage once the process is learned.

## Next steps
- User sends 10 more viral references (500K+ views).
- Run the 4 analyst subagents, distil a playbook, search CC0 asset packs.
