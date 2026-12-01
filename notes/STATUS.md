# Shadow Town pipeline: status (2026-11-18)

## Episode log
| # | Title | Length | Score | Notes |
|---|---|---|---|---|
| 1 | Shadow Town ("your shadow grows every time you lie") | 1:33 | 84.4% (round 7; pacing 90, story 89, sound 87, captions 91, characters 80, animation 77, environment 71) | Uploaded-ready. Final tweaks after round 7 not re-scored. Voice never checked by a human or AI end to end. |

Episode 1 source files are archived in `episodes/ep01/` (narration2.json, timeline.json, audio/narr2_c.wav, align2_c.json, vo.wav, mix.wav); the same files still sit at the repo root until episode 2 replaces them.

## Delivered
- Episode 1 "Shadow Town": out/shadow_town_final_v8_1080x1920.mp4 (1:33, 1080x1920, -14.3 LUFS). Evaluator score 84.4% vs the viral references (pacing 90).

## How to rebuild episode 1
1. Narration: `python build_vo2.py c 1.07` (uses audio/narr2_c.wav take + audio/align2_c.json), then `python level_vo.py`, then `cp timeline.json src/timeline.json`.
2. Mix: `python audio/mix.py` then `audio/norm.sh audio/mix_raw.wav public/mix.wav`.
3. Video: `npx remotion render src/index.ts Film out/final.mp4 --props='{"audio":"mix.wav"}' --concurrency=4 --crf=18` (about 30 min). Half-res preview: composition FilmSmall (about 9 min).
4. Quick shot check: `node tools/sheet.cjs 0.5 0 99` -> out/sheet_0_0.5.jpg.
Python deps: faster-whisper, numpy, scipy, soundfile. TTS + analysis need a Gemini API key (not stored here).

## Decisions from the user
- No music in the videos (user, 2026-11-30): sound design is the voice, foley and ambience only.
- Voice must sound natural, not fast: no speed-up (tempo 1.0), natural pauses; a longer episode (about 2:20-2:30) is fine.
- Storage: private GitHub repo AmrMohamed17/town-studio (created and pushed).
- Quality bar: each video >= 85% and higher than the previous one.
- Cadence: the user starts each video.
- Visuals: allowed to switch to free CC0 Roblox-style 3D asset packs.
- Process: 4 analyst subagents (animation, pacing, sound, script with hook and twist) on 10 more viral references, then evaluate each new video until it passes. Spend tokens freely on the first videos, then cut usage once the process is learned.

## Reference batch 2 (done)
- 13 Instagram reels were sent; 12 were downloaded. r13 is restricted-audience and could not be downloaded.
- The four analysts (script, pacing, animation, sound) are done. Their reports are in `notes/refs/batch02/reports/`, merged into `notes/playbook.md`.
- agent-reach was reviewed and not installed: it is read-only, needs the user's own Instagram/Facebook login, and doesn't download video.

## Episode 2 progress
- Script v3 approved by the user (evaluator 85.3% on v2, estimated 88.5% for v3).
- Engine upgrades done:
  - framing presets and the two-shot helper;
  - shrinking characters (scale) and anchors;
  - lit faces and blob shadows;
  - instanced crowds, particles and props;
  - the overlay layer (bubbles, pop-ups, AIR timer, counters, height tags, titles);
  - grading and flash;
  - new captions.
- All 86 shots are built on a placeholder timeline.
- Still weak, to revisit after the voice: the firemen shrink, Milo shrinking (7 ft to 4 ft), the purse interior, and the chest shots (Milo's face never in frame).
- Voice done (2026-11-30):
  - Achird beat Puck: pitch 186-204 vs 170 Hz in act A, and less harsh highs (8 kHz+ -18 vs -11 dB).
  - With "tense / shocked" styles, both voices dropped pitch and got creaky in acts C-D. The new styles (bright, loud, "never whisper, never lower the pitch", "like a sports commentator") fixed it: take a2 has 0% creak in A-D.
  - Act E was recorded alone (take e2, 198 Hz) and spliced in at the D/E pause. Source files are in episodes/ep02/audio.
  - Build: gap .11, act gap .20, holds {28:.5, 29:.42, 38:.35}, cap .14, threshold -32 dB, tempo 1.12. Result: 118.2 s, 4.05 words/s, sentence-gap median ~.17 s, last quarter 1.03× the first, twist at 70%.
  - Whisper check: 96% match; the differences are digits and "sorries" heard as "saris". The Gemini listening pass was rate-limited, so the user is asked to listen.
  - The free tier allows 10 TTS requests per day; this episode used 6-7.
- The user rejected the fast voice (sped up 12%, pauses about 0.17 s): "very fast, not natural". A re-record is planned with calm conversational styles (about 150 words per minute) and natural pauses (gap .28, act gap .45, tempo 1.0); the build settings are in narration2.json.
- 2026-12-01: switched to ElevenLabs.
  - Auditions: Adam, Liam, Will and Chris. The user picked Chris with Liam's pacing and emotion on the twist, recorded on eleven_v3 with tags.
  - Full take c3: 178 s raw, built to 152.2 s (3.15 words/s) with exact forced-alignment word times. 97% transcript match (the only miss is "sorries").
  - The mix was rebuilt on the new voice, with the EQ retuned for Chris.
- Listening skills installed: sound-ear (vendored, MIT; two compatibility fixes in bin/clap_label.py for newer transformers) and audio-listening (fetched by setup.sh, not committed: no licence file). OpenRouter listening was declined because it isn't free.
- Next: the user listens to the voice and mix; then shot timing fixes on the new timeline, the preview render and evaluation.
- 2026-12-01: the user rejected preview 4 (engine-v2 ep02) as "completely broken" and asked for a from-scratch rebuild in episode 1's style. Answers:
  - cartoon scale, no overlays, episode 1 captions;
  - a 30-second test first. The user approved the test, then asked for about 90 s and light background music.
- Episode 2 rebuild (`src/episodes/ep02b/`; compositions Film and FilmSmall; the old version is kept as Ep02v1Small):
  - script cut to 28 beats and 307 words, approved ("Yes, record it");
  - ElevenLabs Chris take s2, built with `build_vo2.py s2 1.03`: 92.8 s, 3.31 words/s;
  - music synthesized by `audio/music_ep02b.py` (pizzicato, a hush on "stayed", a bell at the end), mixed 18 dB under the voice by `audio/mix_voice_music.py`;
  - no sound effects (user decision).
  - Visual rules that worked: hand-placed cameras F() and unlit cartoon faces; the one-inch hero stands on Milo's palm in the vault, so tiny and giant share a frame; frame one-inch characters at about 0.25 m wide.

- 2026-12-01 (later): the user rejected the ep02b preview ("the music is broken, the animation is also broken, I wanted it exactly like the first video"). Answers: music "same style, warmer track"; voice "exactly like episode 1" (Gemini Puck, tempo 1.07); SFX "yes, like episode 1"; everything broken in the picture (sizes, face close-ups, confusing cuts, glitches); sizes "change freely, without breaking anything".
- Episode 2 version c (`src/episodes/ep02c/`, compositions Film/FilmSmall; ep02b kept as Ep02bSmall):
  - voice: `tts2.py` Puck with episode 1-style act prompts; act E re-recorded brisker (`ACTS=E`) and spliced; `align2.py` (Whisper); `build_vo2.py p2 1.07` with episode 1's default pauses (gap .24, act gap .55, cap .26, hold .6 after beat 18): 95.6 s, pace flat 3.4 -> 3.1 words/s;
  - music: episode 1's "Echoes of the Past" for acts A-B, CC0 "Emotional Piano" (solo) by Centurion_of_war for C-E, hard drop on "stayed";
  - sound: `audio/mix_ep02c.py` copies `audio/mix.py`'s instruments, levels and ducking; shrink sound = episode 1's growth sound falling; -14.1 LUFS;
  - picture: 55 shots in episode 1's grammar (wide first, whole bodies, few close-ups); hero .3 (knee height), one inch = .12; keyhole 1.8x; hinged vault door; lobby rope removed.

- 2026-12-01: the user accepted version c for delivery ("There are still problems with animation, but it's good for now. Make it 1080p"). Final: out/sorry_shrinks_ep02_1080x1920.mp4 (composition Film, crf 18, audio public/ep02c_mix.wav). Animation quality is the open problem to work on next; ask the user which moments still look wrong.

- 2026-12-01: the user asked to remove the background music and keep the sound effects. Delivered out/sorry_shrinks_ep02_1080x1920_nomusic.mp4: the 1080p picture with the NOMUSIC=1 mix (public/ep02c_mix_nomusic.wav, -14.0 LUFS) swapped in, video stream copied.

## Next steps (episode 2; the user starts it)
1. Engine upgrades from playbook section 5: framing presets, rule badge, pose library, overlays, inserts and signs, crowds, grading and particles, captions.
2. Audio upgrades: the voice EQ chain, ducking, a pulsed tonal CC0 track, foley on spoken words, fewer booms; then an Achird vs Puck audition.
3. Script from the playbook template. Candidate premises: Joke quakes, One undo, Rain houses.
4. Bar: ≥85% and >84.4%.
