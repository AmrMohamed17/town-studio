---
name: town-episode
description: Produce one new "In this town..." blocky-3D story reel (1080x1920, 80-140 s) end to end in this repo - story, script, narration, shots, sound, render, evaluation, delivery and commit. Use whenever the user asks for a new video/episode, the daily video, or to remake/improve an episode.
---

# Make one episode

Read `notes/STATUS.md` first (decisions, episode log with scores, open issues), then `notes/playbook.md` if it exists (distilled findings from the reference analysts). The previous episode's score is the bar: the new one must score **>= 85% and higher than the last** on `notes/RUBRIC.md` before it is delivered.

## 0. Setup check (fresh machine)
`bash tools/setup.sh` once. Gemini key: ask the user for it through a secure credential form, never in chat; store it in a file outside the repo. Free-tier limits seen so far: `gemini-3.8-flash-tts` 10 requests/day, `gemini-3.8-flash-lite-tts` 3/min; text/video models are often overloaded (retry, fall back across models).

## 1. Story (the part that makes it go viral)
Follow `notes/playbook.md` section 1 and the 12-beat template in `notes/refs/batch02/reports/script.md` (scale its seconds by 1.15). In short:
- "In this town, ..." hook (8-14 words) by 3.5 s;
- stakes by 8 s;
- 3 examples (funny, costly, loophole);
- "But me..." by 15 s;
- a named loved one at stake by 35%;
- a plant paid off 35-50 s later;
- "Until one night..." at 30-40%;
- escalation of at least 30% with a countdown;
- a question at 55-65%;
- the twist at 68-78%, reusing the rule's own wording;
- 3 re-explained details;
- **the protagonist acts in the climax**;
- a resolving ending (never a threat to the viewer);
- a refrain repeated 2-3 times.

Target 100-115 s, 420-480 words, ≥14 number words, "you" ≤1.5 per 100 words, FK grade ≤3.5. The premise must be original every time; the premise list is in `script.md`. No slurs and no gore.

## 2. Script file
Write `narration2.json`:
- `beats`: a list of `{i, sec, role, text, payoff_of?}`. One idea per beat. `sec` is the act letter, A-E. `role` is one of hook, mechanic, example, difference, plant, inciting, escalation, question, twist, explain, climax, ending.
- `styles`: one per act.

Every style starts from the energetic base prompt in playbook section 2 and adds one escalation word. Never use quiet, calm, cold, whisper or "close to the mic". Before any TTS request, lint the script against the playbook table.

## 3. Voice
1. Run `python tts2.py <key> audio/narr2_X.wav`, then `python align2.py audio/narr2_X.wav X`. Re-take if the median syll/s inside sentences is under 6.2, if any act's F0 is outside ±10% of act A, or if Whisper drops words.
   - Voice: Achird (it beat Puck in the episode 2 audition), passed as the 4th argument to `tts2.py <key> <out> "" Achird`. `ACTS=E` re-records only some acts; splice them only at an act-change pause, and only if the pitch matches within 10%.
   - Measure each take with `tools/eval/f0_acts.py <wav> <tag>` (pitch, voicing and creak per act) and `tools/eval/sound_bright2.py <wav>` (band shares).
   - Styles that say tense, cold, shocked or quiet make the voice drop and creak. Use bright, loud, "never whisper, never lower the pitch", "like a sports commentator".
2. In `build_vo2.py`:
   - `GAP` default .13; act changes .24; at most 2 deliberate holds of .65-.85, both in the last 25%;
   - `CAP` .14; silence threshold -32 dB;
   - no `SLOW`; `lead` 0; end at the last word + .25 s.
3. Put the build settings in `narration2.json` under `build` (episode 2: `{gap: .11, act_gap: .2, cap: .14, thr: -32, holds: {beat: s}}`). Run `python build_vo2.py X 1.12`, then `python level_vo.py` (every line within ±3 dB on 1-4 kHz, no high shelf), then copy `timeline.json` to `src/episodes/epNN/timeline.json`; episode 1 used `src/timeline.json`.
4. Target: 4.0-4.5 words/s, sentence gap median 0.16-0.26 s, last quarter ≥0.9× the first.

Never time-stretch acts separately or cut inside words.

## 4. Picture
Episodes from ep02 on live in `src/episodes/epNN/`:
- `film.js` holds the cast, shots and overlays; `sets.js` holds the sets.
- They are built on the shared engine (below). Episode 1 still uses `src/engine/film.js`.
- `src/Root.tsx` registers the current episode as `Film`/`FilmSmall`, and older ones under their own ids (`Ep01`).

Until the voice exists, build a placeholder timeline: `python3 tools/fake_timeline.py episodes/epNN/narration2.json src/episodes/epNN/timeline.json`. Shots are keyed to beat and word indices, so they follow the real timeline automatically later.

Shared engine:
- **`src/engine/core.js`:** renderer, bloom, the grade pass and white flash.
  - `S(b0, b1, f0, f1, set, mode, fn, meta)` adds a shot. A fraction may be `{w: i}`, which cuts in the gap before word i. `meta` can hold `{subject, grade, flash: [t, dur]}`.
  - `FR(feet, height, preset, camYaw, k, o)` frames one character. Presets: ECU, CU, MCU, MS, FULL, WIDE. Options: `low`/`high`, `side`, `zoom`, `push`.
  - `TWO(p1, h1, p2, h2, k, o)` frames a two-shot. Use it whenever two subjects share a shot: the 9:16 frame is very narrow.
  - `F` and `C` give raw camera control.
  - `wt(b, w)` returns word times; `spk(T)` tells you whether someone is speaking.
  - **Camera convention:** camYaw/yaw is the direction from the subject to the camera. A character with yaw Y faces (sin Y, cos Y), so a frontal shot uses camYaw = Y.
- **`blocky.js`:**
  - State: `scale` (shrinking), `lie` (1 on the back, -1 face down), `sit`, `walk`.
  - Anchors: `anchor('head'|'face'|'pocket'|'chest'|'back'|'handL'|'handR')`. `A.name(state)` poses the character immediately, so anchors read the current frame.
  - Spec options: `litFace` (faces lit by the scene), `blob` (contact shadow), `pocket`, letter on the top, hats (`beanie`, `helmet`).
  - New faces: cry, grin, laugh, determined, beg, yell, gasp.
- **`crowd.js`:** instanced crowds of 10-150 people. Modes: idle, cheer, walk, yell, point; options `stroll`, `walkDir`, `look`.
  - People near the camera (`clear`) and inside `avoid` circles are hidden automatically.
  - Update crowds after the camera is set (see the ep02 `crowd()` helper).
- **`fx.js`:** particles: confetti, rain, dust, sparkle, puff.
- **`props.js`:** storefront, bank facade, vault door with keyhole and time-lock dial, ruler, coin, cake, sandwich, purse, detail patches (fine ground texture for macro shots). Also `INCH` and `hIn(inches)`.
- **`src/Overlays.tsx`:** bubble, pop, timer, counter, tag (height tags, i.e. the rule drawn on the body) and title. Driven by the `overlays` list the episode returns; anchors come from `render()`.
- **Captions (`src/Episode.tsx`):** original case, 92 px; numbers are red and the episode's keywords get their own colours.

Lessons:
- Tiny-scale shots need ground-relative camera heights (built into FR/TWO).
- Keep point lights out of macro shots; they blow out.
- Use metalness ≤ .35, since there is no environment map.

Rules from the playbook:
- subject at ≥45% of frame height in ≥65% of shots;
- body motion in ≥60% of shots;
- an expression change on every cut;
- ≥4 readable texts;
- 2 crowd shots;
- bubbles and pop-ups;
- a grade per act;
- a flash only on the reveal word.

**Check fast:** `node tools/sheet.cjs 0.5 0 99` (prints the subject-size check), `node tools/frames.cjs 12.3,40.1 300`, and `EP=ep01` for episode 1. For overlays, run `npx remotion still src/index.ts FilmSmall out/s.png --frame=N`.

## 5. Sound
Run `python audio/mix.py`, then `audio/norm.sh audio/mix_raw.wav public/mix.wav`. Follow playbook section 4; the code changes are in `sound.md`, section "Episode 1 fixes".
- Voice band shares on target; mix 60-250 Hz ≤-8 dB; LRA ≤2.5.
- Voice 14±3 dB over the bed; music ducked only 1-3 dB.
- 12-20 literal foley effects per minute on the spoken words; ≤8 booms per minute.
- Pulsed tonal music at 95-130 BPM; 1-2 hard music stops on the twist; open hot; end ≤0.3 s after the last word; near mono.
- Check with `.venv/bin/python tools/eval/sound_bright2.py public/mix.wav`.
- Only CC0 or public-domain sources, each listed in `audio/CREDITS.md`.

## 6. Check, render, evaluate
1. `python tools/eval/measure.py out/draft.mp4 timeline.json audio/vo.wav` must show: -14 +-0.5 LUFS, no line > 4 dB from median, captions on the voice, sentence gaps median 0.16-0.26 s, no unintended black spans.
2. Preview render (composition `FilmSmall`, about 9 min) -> evaluate with the `town-evaluate` skill -> fix -> repeat. Start the full render (`Film`, about 30 min) in the background while the evaluator works on the last preview.
3. Deliver the full render with SendUserFile, plus a short note: score, what changed vs last episode, anything unverified (e.g. nobody listened to the voice).

## 7. Save
Copy the narration take and timeline into `episodes/epNN/` (narration2.json, timeline.json, audio/narr2_X.wav, audio/vo.wav, the mix), update `notes/STATUS.md` (episode log row: title, length, score per category, lessons), commit and push. Never commit rendered videos or keys.

## Token budget
Early episodes: full evaluator rounds until the bar is met. Once the process is stable: write the script, run `measure.py` and the contact sheet yourself, and run the evaluator once on the preview (one round) instead of 4-7; skip re-scoring when a fix is purely mechanical and measurable.
