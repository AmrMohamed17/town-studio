# town-studio: daily "In this town..." story reels

Vertical (1080x1920) blocky-3D story videos for YouTube and Facebook, made in code:
Three.js scenes rendered by Remotion, Gemini TTS narration, CC0 music and foley.
Current status, decisions and history: `notes/STATUS.md`. Scoring rubric: `notes/RUBRIC.md`.

## Setup (fresh machine)
- `npm install` (Remotion 4, three, @react-three/fiber, @fontsource/poppins).
- Python 3 venv with `faster-whisper numpy scipy soundfile` for alignment and mixing.
- Headless Chromium with SwiftShader WebGL (Playwright's bundled Chromium works). `remotion.config.ts` sets the `swangle` GL renderer.
- A Gemini API key is needed for TTS (`gemini-3.8-flash-tts`, voice "Puck") and for video analysis. Never commit it; keep it outside the repo and pass the file path to the scripts.

## Pipeline for one episode
1. Script: `narration2.json` (beats with act letters A-E and per-act style prompts). Keep one idea per beat.
2. Voice: `python tts2.py <keyfile> audio/narr2_X.wav` (one natural take of the whole script), `python align2.py audio/narr2_X.wav X`, then `python build_vo2.py X 1.07` (cuts only inside real silences, sets explicit pauses, writes `timeline.json`), then `python level_vo.py`, then `cp timeline.json src/timeline.json`.
3. Picture: shots live in `src/engine/film.js` (one `S(beatFrom, beatTo, fracFrom, fracTo, set, mode, fn)` per shot), characters in `src/engine/blocky.js`, sets in `src/engine/world.js`. Check every shot fast with `node tools/sheet.cjs 0.5 0 99` (writes `out/sheet_0_0.5.jpg`) or specific times with `node tools/frames.cjs t1,t2,...`.
4. Sound: `python audio/mix.py`, then `audio/norm.sh audio/mix_raw.wav public/mix.wav` (-14 LUFS, -1.5 dBTP). Every sound source must be CC0/public domain and listed in `audio/CREDITS.md`.
5. Render: preview `npx remotion render src/index.ts FilmSmall out/draft.mp4 --props='{"audio":"mix.wav"}'` (about 9 min); final composition `Film` at `--crf=18` (about 30 min).
6. Evaluate against the reference reels with the rubric; each new episode must score at least 85% and higher than the previous episode before it is delivered.

## Lessons learned (episode 1)
- Never time-stretch narration per act or slice it word by word; use one natural take and only adjust pauses inside true silences.
- Level-match every line on the 1-4 kHz band; duck all sound effects under the voice; keep booms off spoken words.
- Caption word starts must follow the real voice onset; snap mid-line cuts to gaps between words.
- Big flat shadow shapes can read as black frames; keep dark areas under about half the frame.
