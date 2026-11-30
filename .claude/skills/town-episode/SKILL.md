---
name: town-episode
description: Produce one new "In this town..." blocky-3D story reel (1080x1920, 80-140 s) end to end in this repo - story, script, narration, shots, sound, render, evaluation, delivery and commit. Use whenever the user asks for a new video/episode, the daily video, or to remake/improve an episode.
---

# Make one episode

Read `notes/STATUS.md` first (decisions, episode log with scores, open issues), then `notes/playbook.md` if it exists (distilled findings from the reference analysts). The previous episode's score is the bar: the new one must score **>= 85% and higher than the last** on `notes/RUBRIC.md` before it is delivered.

## 0. Setup check (fresh machine)
`bash tools/setup.sh` once. Gemini key: ask the user for it through a secure credential form, never in chat; store it in a file outside the repo. Free-tier limits seen so far: `gemini-3.8-flash-tts` 10 requests/day, `gemini-3.8-flash-lite-tts` 3/min; text/video models are often overloaded (retry, fall back across models).

## 1. Story (the part that makes it go viral)
The proven shape across the references (see `notes/refs/*.transcript.txt`):
1. **Line 1 = the town rule**, said in the first second: "In this town, <strange rule>." No intro.
2. **2-4 quick examples** of the rule on other people, one of them darkly funny, one showing the cost (someone vanished/changed). One sentence each.
3. **The one rule you must never break**, shown on a sign.
4. **The narrator's problem** by about 15-22 s: he is the exception ("I don't have a shadow").
5. **Mystery escalation**: 3-5 clues that quietly point at the twist (planted details the viewer will re-read).
6. **The twist** at 75-90% of runtime that re-explains the clues ("because I am one").
7. **Fourth-wall ending** aimed at the viewer, ideally a loop back to line 1 or a pun, ending in motion, not on an end card.
Rules: original premise every time (never copy a reference's premise), first person, simple words, sentences of 3-12 words, about 300-330 words for about 85-95 s, no slurs or gore. Check that every clue is paid off.

## 2. Script file
Write `narration2.json`: `beats` = list of `{i, sec, text}` (one idea per beat; `sec` = act letter A-E: A rule/examples, B problem, C mystery, D twist, E ending) and `styles` per act. Styles must say "fast-paced"/"brisk" for every act (slow styles made the voice drag and needed time-stretching, which ruined the rhythm). Use `<short pause>` inline only for a comic beat.

## 3. Voice
1. `python tts2.py <key> audio/narr2_X.wav` twice (two takes, two requests), `python align2.py audio/narr2_X.wav X` for each; pick the take with speaking speed 5.5-6.5 syllables/s of speech in every act and coverage >= 0.99.
2. Set pauses in `build_vo2.py` (`GAP` dict, seconds of true silence after a beat): default 0.24; act changes 0.5-0.6; after setup lines 0.35-0.42; after punch lines 0.2; comic pause 0.4-0.65; ellipsis before the twist line 0.5-0.6; hold after the twist 0.7; 0.9-1.0 before the final question. Internal pauses capped at 0.26.
3. `python build_vo2.py X 1.07` then `python level_vo.py` (every line within +-3 dB on 1-4 kHz) then `cp timeline.json src/timeline.json`.
Never time-stretch acts separately or cut inside words. Only stretch a single rushed line (0.85-0.9x) if measurement shows > 8.5 syllables/s.

## 4. Picture
- Shots: `src/engine/film.js`, one `S(beatFrom, beatTo, fracFrom, fracTo, set, mode, fn)` per shot; about one shot per 1.2-2 s; `F(center, w, h, yaw, pitch, k, opts)` frames a box automatically (use it, not raw camera positions). Mid-line cuts snap to word gaps automatically.
- Characters: `makeBlocky(spec)` in `src/engine/blocky.js` (face expressions: neutral, smile, happy, sad, worried, scared, shock, smirk, closed, angry, creepy, talk, blank, dead, shadow, shadowsmile; options talking, idle, walk, sit, lie, shadowLen, shadowForm). Reuse the cast and make one new hero design per episode so the channel has continuity.
- Sets: `src/engine/world.js` (town with gold/noon/morning/dusk/night modes, classroom, kitchen, bedroom, underbed, viewer room). Add a set per episode only if the story needs it; dress it with props.
- Rules learned: faces at 30-45% of frame height in dialogue beats; every frame lit (warm fill at night); dark areas under half the frame; one hero per frame; no blocked faces; the viewer/fourth-wall shot at the end.
- Check fast: `node tools/sheet.cjs 0.5 0 99` (one frame per shot -> `out/sheet_0_0.5.jpg`), `node tools/frames.cjs 12.3,40.1` for specific seconds. Look at every sheet before any render.

## 5. Sound
`python audio/mix.py` then `audio/norm.sh audio/mix_raw.wav public/mix.wav`. Update the per-beat SFX placements in `mix.py` for the new story (knocks, booms, footsteps, ambience ranges DAY/NIGHT/ROOM). Rules: music 7-8 dB under the voice in pauses; all SFX ducked under the voice; booms start after the twist word and are short; near-silence 0.6-0.9 s before the final question; only CC0/public-domain sources, each listed in `audio/CREDITS.md`.

## 6. Check, render, evaluate
1. `python tools/eval/measure.py out/draft.mp4 timeline.json audio/vo.wav` must show: -14 +-0.5 LUFS, no line > 4 dB from median, captions on the voice, no silence between lines under 0.18 s, no unintended black spans.
2. Preview render (composition `FilmSmall`, about 9 min) -> evaluate with the `town-evaluate` skill -> fix -> repeat. Start the full render (`Film`, about 30 min) in the background while the evaluator works on the last preview.
3. Deliver the full render with SendUserFile, plus a short note: score, what changed vs last episode, anything unverified (e.g. nobody listened to the voice).

## 7. Save
Copy the narration take and timeline into `episodes/epNN/` (narration2.json, timeline.json, audio/narr2_X.wav, audio/vo.wav, the mix), update `notes/STATUS.md` (episode log row: title, length, score per category, lessons), commit and push. Never commit rendered videos or keys.

## Token budget
Early episodes: full evaluator rounds until the bar is met. Once the process is stable: write the script, run `measure.py` and the contact sheet yourself, and run the evaluator once on the preview (one round) instead of 4-7; skip re-scoring when a fix is purely mechanical and measurable.
