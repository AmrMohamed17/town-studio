# town-studio: daily "In this town..." story reels

Vertical (1080x1920) blocky-3D story videos for YouTube, TikTok, Instagram and Facebook, made in code:
Three.js scenes rendered by Remotion, Gemini TTS narration (voice Puck), and CC0 foley and ambience.

**Before any episode work, read `notes/RECIPE.md`.** It is the exact approved recipe (every command and setting) plus a table of mistakes not to repeat. Also read:
- `notes/STATUS.md`: decisions and history;
- `notes/playbook.md`: rules with numbers from 18 viral references;
- `notes/PUBLISHING.md`: captions, platform settings, posting time, bios, brand files;
- `notes/RUBRIC.md`: the scoring rubric.
- `notes/LOOK_EP05.md`: the approved look (detailed, colourful rooms and town, motion capture, checked cameras) to reuse in every new episode.
- `scripts/`: all 18 viral reference scripts ranked by likes, our episode scripts, and `scripts/HOW_TO_WRITE.md` (how to write the perfect script). Read it before writing any script.

## Working with this user
- **Every episode must match the last approved one** in voice, sound and animation (RECIPE section 0b). Since 2026-12-05 episode 3 is no longer the reference (the user: "it's not good enough anyway; you measure it yourself and you decide"): `tools/match_episode.py` against episode 3 is information only; judge quality directly and say what you decided.
- Ask clarifying questions before acting (the user's standing preference). Give concrete options with a recommendation.
- "Like episode 1" means reuse episode 1's actual files and settings from this repo: the engine, `tts2.py` with Puck at tempo 1.07, `audio/mix.py`'s chain, CC0 tracks and samples. Never invent a new engine, voice provider or music on your own. Episode 2 was rejected twice for that.
- Delivered sound is voice plus sound effects. Story episodes 1-6 had no music (the user removed it from episode 2). Since episode 7 v3 (2026-12-08, Zelva-style, approved by the user) a low CC0 suspense bed runs under the voice: `notes/ZELVA.md`.
- The user (2026-12-08): rules from earlier episodes may be dropped when a better option for virality exists ("forget about the last video and take only what could help us"). Pacing target: `notes/ZELVA.md` (about 165 wpm, speed changes by context, hold-burst-hold camera).
- The user's judgement leads. Show a preview, then ask what is wrong before redoing anything.
- The user's logo (`brand/moose_source.jpg`) is used exactly as given; brand assets stay minimal (white, the logo, dark text).

## Skills in this repo (`.claude/skills/`)
- `town-episode`: make one new episode end to end. Start here for any new video.
- `town-evaluate`: score a draft against the reference reels with an evaluator subagent.
- `town-references`: analyse new viral reels with four analyst subagents into `notes/playbook.md`.
- `remotion-*`: Remotion's official agent skills (vendored, v4.0.543). Remotion is free for individuals and companies of up to 3 people.
- `sound-ear` (vendored) and `audio-listening` (fetched by `tools/setup.sh`): local listening checks.

## Tools
- **Setup and frame checks:**
  - `tools/setup.sh`: one-time setup.
  - `tools/sheet.cjs` (one frame per shot at a given position): `EP=epNN node tools/sheet.cjs 0.5 0 120`.
  - `tools/frames.cjs` (chosen times): `EP=epNN node tools/frames.cjs t1,t2 300`.
  - `tools/shots_json.cjs epNN`: the shot list the mixer reads.
  - `tools/overlap.cjs epNN`: finds bodies passing through each other (every shot, every 0.1 s); it must report "no overlaps" before any render.
  - `tools/clearance.cjs epNN`: finds shots whose camera is blocked (walls, props, railings, arms filling the frame); it must report "clear" before any render.
  - `tools/look.cjs '<json [{t,p,tg,fov}]>'`: a free camera at any time, to try framings before writing them.
  - `tools/quickpic.cjs [t0] [t1] [w]` (EP=epNN): a local 10 fps render and match_episode's picture rows (motion, brightness...) in about 16 min, within about 1% of a Lambda render.
- **Voice:**
  - `tts2.py` (Gemini TTS; `-` = proxy-injected key);
  - `align2.py` (Whisper word times); `align2c.py` (the same in 20 s windows: use it when a long take loses words, episode 5);
  - `tools/splice_act.py` (splice in a re-recorded act);
  - `build_vo2.py` (pauses and tempo);
  - `level_vo.py` (line levels).
- **Sound:**
  - `audio/mix.py` (episode 1), `audio/mix_ep02c.py` (episode 2), `audio/mix_ep03.py` (episode 3) and `audio/mix_ep04.py` (episode 4, the current template: no music);
  - `audio/norm.sh` (-14 LUFS, -1.5 dBTP).
- **Measurement:**
  - `tools/match_episode.py ref new [ref.mp4 new.mp4]`: voice, mix and picture of a new episode against the approved one (required).
  - `tools/eval/`: `measure.py`, `sound_bright2.py` (band balance), `f0_acts.py`, `rhythm.py`, `cuts.py`.
  - `tools/refs/`: reference downloads, transcription and analysis.
- **Brand:** `brand/CAPTIONS.md` (the house caption style), `brand/trace_logo.py` (vector trace of the logo), `brand/render_svg.cjs` (any size), `brand/banner.cjs` (YouTube banner).

## Episodes
| # | Title | Code | Sources |
|---|---|---|---|
| 1 | Shadow Town | `src/engine/film.js`, composition `Ep01` | `episodes/ep01/` |
| 2 | Sorry Shrinks (version c, delivered) | `src/episodes/ep02c/film.js`, compositions `Ep02`/`Ep02Small` | `episodes/ep02c/` (narration, takes, alignment, timeline, shots, mixes) |
| 3 | One Undo (delivered) | `src/episodes/ep03/film.js` and `sets.js`, compositions `Ep03`/`Ep03Small` | `episodes/ep03/` |
| 4 | The Mirror | `src/episodes/ep04/film.js` and `sets.js`, compositions `Ep04`/`Ep04Small` | `episodes/ep04/` |
| 5 | The Clock (final build `ep05x`: viral pacing, Toy Block captions, restaged with motion capture) | `src/episodes/ep05x/film.js` (sets from `ep05/sets.js`, rooms dressed with `src/engine/roomkit.js`), compositions `Film`/`FilmSmall` (also `Ep05xSmall`); version 2 is `Ep05v2Small`, version 1 `Ep05v1Small` | `episodes/ep05x/` (narration, vo, shots); mix `audio/mix_ep05x.py` -> `public/ep05x_mix.wav` |
| 6 | The Silent Call (the first mystery puzzle) | `src/episodes/ep06/film.js`, compositions `Ep06`/`Ep06Small` | `episodes/ep06/`; mix `audio/mix_ep06.py` -> `public/ep06_mix.wav` |
| 7 | The Locked Door (Christie-style: the narrator is the killer; real CC0 SFX) | `src/episodes/ep07/film.js`, compositions `Ep07`/`Ep07Small` | `episodes/ep07/` (narration, takes, vo, shots); mix `audio/mix_ep07.py` -> `public/ep07_mix.wav`; SFX `audio/sfx/ep07/` |

Rejected builds are kept for reference only: `src/episodes/ep02/` (`Ep02v1Small`) and `src/episodes/ep02b/` (`Ep02bSmall`). Only `ep02b/sets.js` (lobby, vault, school) is reused.

## Setup (fresh machine)
- `bash tools/setup.sh`: npm packages, the `.venv` Python tools, Playwright, ffmpeg and the listening skills. Run Python tools with `.venv/bin/python`.
- Headless Chromium with SwiftShader (`remotion.config.ts` sets `swangle`). Render with `--timeout=300000 --concurrency=3`.
- Render previews and finals on AWS Lambda (eu-north-1, keys in the environment): RECIPE section 5b. Locally a look-2 preview takes about 2.5 h.
- Gemini key: the user adds it as a Network secret in the environment settings (host `generativelanguage.googleapis.com`, header `x-goog-api-key`, no prefix); the secure credential form refuses that header. Never put it in chat or in the repo. The free tier allows about 10 TTS requests a day.
- Never commit rendered videos (`out/`) or keys.

## Lessons learned
- **Voice:**
  - One natural take; only pauses change. Never time-stretch per act or slice word by word.
  - Puck at tempo 1.07, pause .24 between sentences and .55 at act changes.
  - Every act style says "fast-paced, minimal pauses". A calm style for the ending halved its speed.
- **Sound:**
  - Level-match every line on the 1-4 kHz band.
  - Duck all effects under the voice.
  - Booms and slams go in pauses, never on words.
  - Keep the low end lean.
- **Picture:**
  - Episode 1's grammar: about one shot per sentence, wide first, whole bodies with the set, few close-ups, no macro shots, no overlays.
  - Tiny characters next to normal-sized things; the hero .3, one inch .12.
  - Check every shot at its start, middle and end for glitches (RECIPE section 3), and run `tools/overlap.cjs` (RECIPE sections 3b and 3d: precise oriented boxes; hands and shoes may only rest on props they `touch`).
  - The look: RECIPE section 3c (`src/engine/look2.js`, rounded blocks, cuffs, eye-level framing, reference-style captions), after the user's reference reel r13 (`notes/refs/r13_look.md`).
  - Hands on objects: `reach()` / `grab()` place hands on surfaces; wide blocky bodies hold thin props from the outside (RECIPE section 3d).
  - Contrast: the grade pass in `ep03/film.js`; in dark scenes dim the unlit faces (`faceDim`) or the eyes look like they glow.
  - Captions follow the real voice onset; cut in the gaps between words.
  - Caption style: always the house style "Toy Block" (`brand/CAPTIONS.md`: Lilita One, all capitals, 3D edge, key words yellow; `blockCaptions: true`).
  - Keep big dark areas under half the frame.
  - Inside rooms, place the camera with `C()` (explicit position), not `F()`: in a vertical frame `F()` backs the camera out through the wall.
  - To see a face while someone pulls, climbs or holds, put the rope or prop between them and the camera (episode 4's rope over a pulley beam).
- **Story** (playbook):
  - The protagonist acts in the climax.
  - The twist reuses the rule's own wording.
  - The ending resolves the story, never threatens the viewer.
  - No logic holes: say who or what triggers the rule and resets it, and answer every question with the next line (`scripts/HOW_TO_WRITE.md`, "Logic check").
  - About 1 minute for now (the user allows 1-2 min), with roast-style "this is so you" jokes for sharing.
