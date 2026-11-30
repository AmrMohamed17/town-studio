---
name: town-evaluate
description: Score a draft episode against the viral reference reels with an independent evaluator subagent, using the rubric in notes/RUBRIC.md and the measurement tools in tools/eval. Use after every preview render of an episode, and whenever the user asks how good a video is.
---

# Evaluate a draft

## Inputs
- Draft preview: `out/draft.mp4` (540x960 is fine; judge resolution lightly), `timeline.json`, `audio/vo.wav`, `audio/mix.py`.
- References: reels the user supplied (download with `tools/refs/download.sh refs/ <urls>`; keep them out of git). Their transcripts, word timings and analyses are saved in `notes/refs/` (t1-t7 from episode 1). If the reference videos themselves are not on this machine, download them again from the URLs in `notes/refs/index.jsonl`.
- Rubric and weights: `notes/RUBRIC.md` (hook 12, story 18, pacing 12, sound 14, captions 6, characters 12, animation 12, environment 8, polish 6).

## Run it
1. Do the objective checks yourself first (cheap): `python tools/eval/measure.py out/draft.mp4 timeline.json audio/vo.wav`, `python tools/refs/transcribe.py out/draft.mp4` then `python tools/eval/rhythm.py out/draft.words.json notes/refs/t*.words.json`. Fix anything mechanical before spending an evaluator round.
2. Spawn one evaluator subagent (general-purpose) and keep it for the whole episode; continue it with SendMessage each round so it keeps its context. Prompt template below.
3. Optional AI listening pass on 20-30 s clips: `python3 -I tools/eval/listen.py <keyfile> clip.mp3` (often fails with 503/overload; say so if it does - the voice must then be checked by a human).
4. Pass criteria: overall >= 85% AND > previous episode's score (see `notes/STATUS.md`). Record every round's scores in the episode log.

## Evaluator prompt template (first round)
"You are a strict, independent quality evaluator for short-form vertical story videos. Judge how close the DRAFT is in quality to the viral REFERENCE reels and give actionable fixes. Do not edit project files; write working files only under <scratchpad>/eval/. Files: references <paths>, transcripts/word timings in notes/refs/, draft <path>, script narration2.json, timing timeline.json, rubric notes/RUBRIC.md. Measure, don't guess: cut counts and shot lengths (ffmpeg scene detection), words/syllables per second by quarter, pause distribution between lines, loudness, speech-band level per line, bass masking under lines, caption timing vs voice onset. Look at many frames (contact sheets every ~2 s of draft and at least 3 references, close looks at the first 5 s, the twist and the ending). Deliver: a table of each rubric category with weight, score 0-100 and a timestamped justification; the overall weighted %; the top 10 fixes ranked by impact, concrete and implementable in a Three.js + Remotion + synthesized-audio pipeline; bugs with timestamps. Be honest: inflated scores waste the user's time. If a gap is a hard ceiling of this code-made style, say so and estimate the realistic ceiling."
Later rounds: "Round N: evaluate <draft> with the same rubric and strictness. Changes since last round (verify each): <list>. Deliver scores, overall %, which previous issues are resolved, remaining fixes ranked, bugs."

## Known history (episode 1, "Shadow Town")
71 -> 77.4 -> 80.9 -> 82.5 -> 83.3 -> 83.5 -> 84.4%. Biggest wins: pacing (one natural TTS take, explicit pauses), real CC0 audio, level-matched lines. The evaluator's ceiling estimate for the handmade primitive style is about 87-88%; characters (80), animation (77) and environment (71) are the limits. To go higher: CC0 Roblox-style glTF character/town packs (approved by the user) and richer body acting.
