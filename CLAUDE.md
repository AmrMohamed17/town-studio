# town-studio: daily "In this town..." story reels

Vertical (1080x1920) blocky-3D story videos for YouTube and Facebook, made in code:
Three.js scenes rendered by Remotion, Gemini TTS narration, CC0 music and foley.
Current status, decisions and history: `notes/STATUS.md`. Scoring rubric: `notes/RUBRIC.md`. Rules with numbers from 18 viral references: `notes/playbook.md` (read before writing any episode).

## Skills in this repo (`.claude/skills/`)
- `town-episode`: make one new episode end to end (story formula, script, voice, shots, sound, render, save). Start here for any new video.
- `town-evaluate`: score a draft against the reference reels with an evaluator subagent (rubric, measurement tools, prompt templates, history).
- `town-references`: analyse new viral reels with four analyst subagents (animation, pacing, sound, script) into `notes/playbook.md`.
- `remotion-*`: Remotion's official agent skills (vendored from remotion-dev/remotion `packages/skills`, v4.0.543). Remotion is free for individuals and companies of up to 3 people; larger companies need a license (`remotion-license`).

Other skill repos that were read for ideas but are not used by this pipeline (install only if switching approach): heygen-com/hyperframes (HTML-to-video), Tejashmakwana/motionmaxxing (motion-graphics craft rules), MegaTroll222/VOX-COLLAGE-BROLL (collage B-roll via image/video generation).

## Tools
- `tools/setup.sh` one-time setup; `tools/sheet.cjs` / `tools/frames.cjs` fast frame checks; `tools/serve.cjs` static server for them.
- `tools/refs/`: `download.sh` (yt-dlp), `transcribe.py` (Whisper word timings), `analyze_video.py` (Gemini video breakdown) with `reference_prompt.txt`.
- `tools/eval/`: `measure.py` (loudness, cuts, black frames, line levels, bass masking, caption timing, pauses), `rhythm.py` (narration rhythm vs references), `listen.py` (Gemini listening review).
- Reference data: `notes/refs/` (batch 1, t1-t7) and `notes/refs/batch02/` (r01-r12: index, transcripts, word timings, four analyst reports in `reports/`). `tools/eval/cuts.py` detects cuts in dark scenes; `tools/eval/sound_*.py` measure band shares, pauses and opening hits.

## Setup (fresh machine)
- `bash tools/setup.sh`, or manually: `npm install` (Remotion 4, three, @react-three/fiber, @fontsource/poppins).
- Python 3 venv (`.venv/`) with `faster-whisper numpy scipy soundfile yt-dlp` for alignment, mixing and reference downloads. Run the Python scripts with `.venv/bin/python`.
- Headless Chromium with SwiftShader WebGL (Playwright's bundled Chromium works). `remotion.config.ts` sets the `swangle` GL renderer.
- Voice: ElevenLabs (voice Chris, model eleven_v3) from episode 2. The key is a network secret injected by the proxy, never stored in the repo. Episode 1 used Gemini TTS (voice Puck); a Gemini key (outside the repo) is still used for video analysis.
- No music in the videos (user decision); sound is the voice, foley and ambience.
- Listening checks: skills `sound-ear` (spectrogram and offline CLAP sound map) and `audio-listening` (local pictures and loudness).

## Pipeline for one episode
1. Script: `narration2.json` (beats with act letters A-E and per-act style prompts). Keep one idea per beat.
2. Voice: `python3 tts_el.py audio/narr2_X.wav` (one natural ElevenLabs take; `tts` fields carry emotion tags), `python tools/align_el.py audio/narr2_X.wav audio/narr2_X.wav.mp3 X` (exact word times), `python build_vo2.py X 1.0` (natural pauses, clamped, no speed-up), `python level_vo.py`, then copy timeline.json to `src/episodes/epNN/`. Details are in the town-episode skill, section 3.
3. Picture: from episode 2 on, each episode has `src/episodes/epNN/film.js` (cast, shots, overlays) and `sets.js`, built on `src/engine/core.js` (framing presets FR/TWO, shot table, grade and flash), `blocky.js`, `crowd.js`, `fx.js`, `props.js` and `src/Overlays.tsx`. Episode 1 uses `src/engine/film.js`. Details are in the town-episode skill, section 4. Check every shot fast with `node tools/sheet.cjs 0.5 0 99` (writes `out/sheet_0_0.5.jpg`) or specific times with `node tools/frames.cjs t1,t2,...`.
4. Sound: `python audio/mix_ep02.py` (episode 2 on, no music; episode 1 used `audio/mix.py`), then `audio/norm.sh audio/mix_raw.wav public/ep02_mix.wav` (-14 LUFS, -1.5 dBTP). Every sound source must be CC0/public domain and listed in `audio/CREDITS.md`.
5. Render: preview `npx remotion render src/index.ts FilmSmall out/draft.mp4 --props='{"audio":"mix.wav"}'` (about 9 min); final composition `Film` at `--crf=18` (about 30 min).
6. Evaluate against the reference reels with the rubric; each new episode must score at least 85% and higher than the previous episode before it is delivered.

## Lessons learned (episode 1)
- Never time-stretch narration per act or slice it word by word; use one natural take and only adjust pauses inside true silences.
- Level-match every line on the 1-4 kHz band; duck all sound effects under the voice; keep booms off spoken words.
- Caption word starts must follow the real voice onset; snap mid-line cuts to gaps between words.
- Big flat shadow shapes can read as black frames; keep dark areas under about half the frame.

## Lessons learned (reference batch 2; details in `notes/playbook.md`)
- Tight gaps win: a sentence-gap median of 0.16-0.26 s is the strongest pacing predictor of likes (rho -0.61). Keep the energy and speed flat to the end, and never use whispered acts.
- The protagonist must act in the climax, the twist must reuse the rule's own wording, and the ending must resolve, never threaten the viewer.
- Frame characters big (≥45% of frame height), draw the rule on the body, and move bodies in most shots.
- Keep the mix lean in the low end (rho -0.79) with a flat loudness range. Use a pulsed tonal music bed, literal foley, and few booms.
