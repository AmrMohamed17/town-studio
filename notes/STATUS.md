# Town reels pipeline: status (2026-12-01)

How to make an episode: `notes/RECIPE.md`. Publishing: `notes/PUBLISHING.md`.

## Episode log
| # | Title | Length | Result | Notes |
|---|---|---|---|---|
| 1 | Shadow Town ("your shadow grows every time you lie") | 1:33 | Evaluator 84.4% (pacing 90, story 89, sound 87, captions 91, characters 80, animation 77, environment 71) | Gemini Puck, music box + creepy loop, foley. |
| 2 | Sorry Shrinks ("every sorry shrinks you one inch") | 1:36 | Accepted by the user: "There are still problems with animation, but it's good for now." Not scored. | Third build (version c) on episode 1's recipe. Delivered without music, at the user's request. |
| 3 | One Undo ("every wrist has one undo button") | 1:34 | Delivered at 1080p (rendered on AWS Lambda, 73 min, about $1.35) | Gemini Puck, first take (99.4% coverage); clean-animation pass: contrast grade, overlap checker (RECIPE 3b). |
| 4 | Except Me ("when the bell rings nine, everyone falls asleep") | 1:12 | Preview on AWS Lambda; awaiting the user | Script v4 after two logic holes the user found (who rings the bell; the question not answered by the next line). Roast jokes for sharing. Twist: the narrator is deaf; the sound drops to silence on "I've never heard anything". |
| 5 | The Clock ("a giant clock counts down to the next death") | 1:47 | Final 1080p on AWS Lambda (2026-12-06), awaiting the user | Build `ep05x` (compositions `Film`/`FilmSmall`). Viral pacing (sentence gaps median .26 s) with tension holds after key lines and chapter pauses (`build_vo2.py` `holds` and `word_holds`); new last line "I just can't. Not yet."; house captions "Toy Block" (`brand/CAPTIONS.md`); rooms restyled (`src/engine/roomkit.js`); restaged with motion capture everywhere (phase-locked walks, no foot sliding), every camera checked with `tools/clearance.cjs` and `tools/overlap.cjs`; mix -14 LUFS, -2.2 dBTP, LRA 2.9 (`norm.sh` with `TP`/`PRE`). One Lambda call, about 160 lambdas. |

## Delivered files (in `out/`, not committed; rebuild with the recipe)
- Episode 1: `out/shadow_town_final_v8_1080x1920.mp4` (-14.3 LUFS).
- Episode 2:
  - `out/sorry_shrinks_ep02_1080x1920_nomusic.mp4`: **the version to post**. Voice and effects, -14.0 LUFS.
  - `out/sorry_shrinks_ep02_1080x1920.mp4`: with music, -14.1 LUFS.
- Brand (`brand/`): `youtube_profile_2048.png` (also for TikTok, Instagram and Facebook) and `youtube_banner_2560x1440.png`.

## How to rebuild episode 2 (version c) exactly
All sources are in `episodes/ep02c/`.
1. Copy `narration2.json` and `timeline.json` to the repo root, and `audio/*` to `audio/`. Or rebuild the voice from the stored takes:

   ```bash
   .venv/bin/python build_vo2.py p2 1.07
   ```
   ```bash
   .venv/bin/python level_vo.py
   ```

   Take p2 is take p1 with act E from take pE spliced in; the alignment is in `align2_p2.json`.
2. Mix:

   ```bash
   NOMUSIC=1 .venv/bin/python audio/mix_ep02c.py
   ```
   ```bash
   bash audio/norm.sh audio/mix_raw.wav public/ep02c_mix_nomusic.wav
   ```

   Without `NOMUSIC`, the script writes the version with music.
3. Video:

   ```bash
   npx remotion render src/index.ts Film out/sorry_shrinks_ep02_1080x1920.mp4 --props='{"audio":"ep02c_mix_nomusic.wav"}' --crf=18 --timeout=300000 --concurrency=3
   ```

## How to rebuild episode 1
1. Narration:

   ```bash
   .venv/bin/python build_vo2.py c 1.07
   ```
   ```bash
   .venv/bin/python level_vo.py
   ```

   Use the `episodes/ep01/` files: `narr2_c.wav`, `align2_c.json`, and `narration2.json` without a `build` block, so its old per-beat pauses apply. Then copy `timeline.json` to `src/timeline.json`.
2. Mix:

   ```bash
   .venv/bin/python audio/mix.py
   ```
   ```bash
   bash audio/norm.sh audio/mix_raw.wav public/mix.wav
   ```

3. Video: composition `Ep01`.

## Decisions from the user (current)
- **Style:** episode 1 is the model ("I wanted it exactly like the first video"): its look, shot grammar, voice and sound recipe.
- **Voice:** Gemini TTS, voice Puck, per-act emotion styles, tempo 1.07 ("exactly like episode 1"). Not ElevenLabs.
- **Music:** none in the delivered video (episode 2: "remove the background music, keep the sound effects"). If music comes back, use episode 1's approach: real CC0 tracks, ducked, with a drop on the twist.
- **Sound effects:** yes, like episode 1.
- **Length:** about 90 s ("make the video about 90 secs").
- **Sizes:** free to change, "without breaking anything".
- **Brand:** the user's moose logo exactly as given (`brand/moose_source.jpg`); minimal white banner with the tagline. The user rejected restyled sunset art.
- **Storage:** private GitHub repo AmrMohamed17/town-studio. **Cadence:** the user starts each video.
- **Quality bar:** better than the previous episode. The rubric target was ≥85%; the user's judgement now leads.
- **Assets:** CC0 asset packs allowed. Listening tools must be local or free (paid OpenRouter listening was declined).
- **Tokens:** spend freely on early episodes, economise later.
- **Publishing:** worldwide audience, all four platforms, 17:00 UTC (details in PUBLISHING.md).

## Episode 3 notes (2026-12-01)
- The user picked "One Undo" from 3 premises and approved the script after a virality comparison (episode 2 script 85.6%, episode 3 89.1%; whole video about 79% vs 81%).
- The user's animation notes after episode 2: better colour contrast; people walked through each other; a dog was half inside a man's leg. Fixes are in RECIPE section 3b (grade pass, `tools/overlap.cjs`, faces dimmed in the dark, the sun following the camera).
- Length: "not strictly 90 secs, as long as the script is good". Episode 3 is 94.2 s, 333 words.

## Episode 4 notes (2026-12-02)
- The user: length 1-2 min is fine, about 1 min preferred for now; the "except me" format is optional; it needs "share with a friend" pull: roast-style "this is so you" jokes, borderline disrespectful but no slurs.
- Script holes the user caught, now in `scripts/HOW_TO_WRITE.md` ("Logic check"): who triggers and resets the rule (the tower clock), and every question answered by the next line.
- Voice: one Puck take, act B re-recorded (it came out at 8.3 syllables/s against 6.5) and spliced into the middle with the extended `tools/splice_act.py`.
- Picture: new sets in `src/episodes/ep04/sets.js` (bell tower with outside stairs, living room with the kitchen fire and smoke alarm, fire station, café, bird); Mom's house is episode 3's house. 39 shots, no overlaps.
- Sound: `audio/mix_ep04.py`, no music; the bell is only felt (muffled) from "I felt every ring", and every effect falls silent from "I've never heard anything" until "Four".
- Rendering: previews and finals now go to Remotion Lambda (RECIPE 5b); `Film`/`FilmSmall` = episode 4, `Ep03`/`Ep03Small` = episode 3.

## Open issues and next steps
1. **Animation quality** is the main open problem. Before episode 3, ask the user which episode 2 moments still look wrong, and fix the engine or staging.
2. Episode 3: pitch 3 premises, get approval on the script, then follow RECIPE.md. Candidate premises: Joke quakes, One undo, Rain houses.
3. Optional: an `.srt` subtitle file per episode for YouTube and Facebook.

## History of episode 2 (why the recipe looks the way it does)
- Script v3 was approved, then cut to 28 beats and 307 words for 90 s.
- **v1** (`src/episodes/ep02/`): a new "engine v2" with true-scale macro cameras, lit faces, crowds, overlays and an evaluator-driven loop. The voice was Gemini Achird at tempo 1.12, judged "very fast, not natural", then ElevenLabs Chris. The user rejected the preview: "completely broken".
- **v2 / ep02b** (`src/episodes/ep02b/`): rebuilt "in episode 1's style" at cartoon scale (hero .24). The user approved its 30 s test, which became beats 0-6 of version c. The rest had many giant-face close-ups and macro shots. It used ElevenLabs Chris and synthesized pizzicato music. The user rejected it: "the music is broken, the animation is also broken, I wanted it exactly like the first video".
- **v3 / ep02c** (`src/episodes/ep02c/`, delivered):
  - Gemini Puck at 1.07 with act E re-recorded and spliced;
  - episode 1's mix with CC0 music, later removed;
  - 55 shots in episode 1's grammar;
  - hero .3, keyhole 1.8x, a hinged vault door;
  - the glitch checklist at three positions per shot;
  - the vault slam moved into the pause after "vault".

## Reference batch 2 (done)
- 13 Instagram reels were sent and 12 downloaded (r13 is restricted-audience).
- The four analyst reports are in `notes/refs/batch02/reports/`, merged into `notes/playbook.md`.
- agent-reach was reviewed and not installed: it is read-only and needs the user's own social logins.

## 2026-12-04: The Mirror (episode 4), voice v2
- Gemini listened to the voice track (`notes/refs/gemini/voice_mirror.md`, `voice_mirror2.md`): 6.5/10 -> 7.5/10, "good enough to start animating".
- Fixed: the false start and the missing act B sentence (new composite `narr2_m4e`: A take 1, B `m4_BD`, C take 1, D m4b, E take 1, built with `tools/compose_take.py`); Mom re-cast to Aoede (`m4_MOM2.wav`); a little more silence around "Crack"; Bea's counting 3.5 s; breaths and gasps trimmed; character loudness within 2 LU.
- Voice track: `episodes/ep04/audio/vo.wav` + `timeline.json` (113.2 s, 28 lines, word times re-timed from the finished track).
- Still off against episode 3 (narrator only): act B pace -18%, C -14%, D pace -6% and pitch -12%, E pace -11% and pitch -8%. Tomorrow (TTS quota): ONE re-record of acts B-E (`ACTS=BCDE`), styles already in `narration2.json`, then `compose_take.py build` with A from take 1, then `build_vo2`, `level_vo`, `build_dialogue`, `match_episode`.

## 2026-12-04: The Mirror, animation started
- `src/engine/kit.js`: the shot and action kit = episode 3's renderer, look 2, grade, motes, shot table, F()/C() cameras, poses and render loop in one place, plus framings (FR.establish/wide/full/two/group/face) and actions (ACT). New episodes use only the kit.
- `src/episodes/ep04/sets.js`: snow on episode 3's town (lawns, banks, roof), the pond behind episode 3's house (ice, crack that grows, hole, chunks), the bathroom with a geometric mirror (a mirrored copy of the room behind an opening; reflections are twin characters inside it, so "tomorrow" = a twin that differs or is missing), the black cloth, `blackEye()`. Blocky: `mittens`, `C.head`.
- `src/episodes/ep04/film.js`: test shots for beats 0-3 (the mirror rule) and 20-21 (the pond). Overlap check: no overlaps (a person and their reflection are allowed pairs).
- To fix next: haze in the pond two-shot (near snow motes or bank out of focus), Leo's hand must land on Bea's mitten, then the 15-20 s test render with sound on Lambda and a Gemini review.

## 2026-12-05: The Mirror, voice v3
- One long B-E take drifted deep and slow (act D 72 Hz): rejected (`m4_BCDE.wav`). Recording ONE ACT PER REQUEST, each with act A's style plus a mood word, kept the pitch at episode 3's level.
- v3 narrator = `narr2_m4g`: A take 1, B `m4_B5`, C take 1, D `m4_D5`, E take 1. Match vs episode 3 (narrator only): pitch passes in every act (act D 133 Hz vs 128, was 113); pace passes in A and D; B -19%, C -10%, E -18% still slow.
- Next re-record (quota): acts B, C, E one per request; E with act A's style (the "quick rapid" and "eerie" variants came out slower).

## 2026-12-04: The Mirror, voice v4 (m4k)
- The proxy swaps any `x-goog-api-key` header for the saved Network secret, so three "different" keys were one account. `tts2.py` now sends a key file's key in the URL (`?key=`), which Google honours; the user's three account keys live only in the scratchpad.
- 20 more takes (acts B, C, E alone; D+E together; act A's style, "very fast", "low serious", "upbeat", "rushing"): Puck reads this script 10-15% slower than episode 3 whatever the style; faster takes drift in pitch (C +13-27%, B -10%).
- The user chose **tempo 1.14 for the whole track** (no per-act stretch), with the pauses brought back (gap .28, in-sentence cap .32). Voice v4 = A take 1, B `m4_B_g2`, C take 1, D `m4_D5`, E take 1.
- Match vs episode 3: acts A-D pass pitch and pace; words/s, syllables/s, pitch median and pauses pass. Still out: act E pace (-13%), pitch range IQR (73 vs 48, failed in every build), largest act pitch offset (15.4 vs 14.7 allowed, noisy between builds).
- Picture: camera moves x3 (`MOVE`), framed shots push .2 and orbit .12, bright sets expose down: local check motion 12.5, brightness .420 (episode 3: 14.3, .379).

## 2026-12-05: Episode 5 "The Clock"
- The user: start a new episode; free Gemini key (kept only in a file outside the repo); no AWS for now; the story must flow naturally,
  be easy to understand, and end impressive and unexpected, dark if needed but logical; animation and script may depart from the
  recipe if the result is good.
- Script: `scripts/ours/ep05_the_clock.md` (289 words, 24 beats, 86.8 s). Two turns: the twist (the clock causes the deaths: the
  lucky winter) at about 57%, then the dark ending at about 82%. The linter flags the early twist; that is deliberate.
- Voice: ONE full take (`episodes/ep05/audio/narr2_c1.wav`) at tempo 1.14 (the user's episode 4 setting). Retakes of acts C, D, E
  came out higher-pitched (175-195 Hz) and were dropped. Match vs episode 3: pace, pauses and pitch range pass; overall pitch +8%
  and every per-act row fail (act D is excited, act E lower). Word timing: new `align2c.py` (20 s Whisper windows, 99.7% coverage;
  one-pass Whisper skipped a whole climax segment, 94.5%).
- Network: Whisper's model needed huggingface.co, cdn-lfs*.hf.co, us.aws.cdn.hf.co and the xethub hosts on the Default environment.
- Picture: `src/episodes/ep05/` (kit only). New sets: the countdown clock in the square (display, NEXT sign, back door, gears,
  ice for 1979, moss and a cracked display for eleven years later, the jammed wrench), Grandpa's room (free-standing bed so the
  camera can face the visitors across it; the red tin with the key), the hospital ward. Lying characters: chin tilted to the chest
  (headPitch .55) so the face reads from the foot of the bed; the blanket sits just under the face height.
- 55 shots, no overlaps (`overlap.cjs`; the doctor's examination is an allowed contact).
- Sound: `audio/mix_ep05.py` (episode 4's chain, no music). The clock ticks whenever it is on screen and never again after
  "Crunch"; a low toll at zero; heart monitor in the ward. Mix match vs episode 3: all rows pass (effects gain .42*.56).
- Rendering locally: Remotion cannot download its browser here; pass `--browser-executable=/opt/pw-browsers/chromium_headless_shell`.
- **The user (2026-12-05): episode 3 is no longer the reference.** "Don't measure on episode 3, it's not good enough anyway; you
  measure it yourself and you decide." `match_episode.py` against episode 3 is now information only, not a gate. Judge voice, sound
  and picture directly (listening checks, loudness, frame sheets, the reference reels' numbers in `notes/playbook.md`).
  Decision for episode 5: keep take 1's pitch (+8% vs episode 3 is Puck's natural read, and the retakes were worse).
- Script doctor run on the recorded script while the preview renders (`scripts/ours/ep05_doctor.md`).
- **Episode 5 version 2 (2026-12-06).** The user: "the voice is rushed, the animation is not good enough"; copy reel r14's
  animation, sound pacing and emotion (`notes/refs/r14_one_punch.md`). Decisions: recorded script + the 4-line fix, voice Orus
  (one Gemini request, a style per mood: sad slower, joy quicker; `tts3.py`), ambience only (no music), one-word captions.
  Picture rebuilt as `src/episodes/ep05v2/film.js`: 98 shots (mean 1.07 s, r14 1.10 s), every shot moving, medium and medium
  close-up framing (`around()`), expression swaps, warm hard sun (shadow radius 1.5, grade `warm`), stronger background blur,
  a dark blue night for the run and the jam, camera shake, Dutch tilt, a snap zoom, a white flash and sparks on the hits.
  Kit additions are opt-in (`spec.look`, `night` mode, `{t: seconds}` shot bounds, `burst` particles), so episodes 1-4 render
  unchanged. Mix `audio/mix_ep05v2.py` -> `public/ep05v2_mix.wav` (-14 LUFS). `overlap.cjs ep05v2`: no overlaps.
- AWS: the environment has the Remotion keys and now the eu-north-1 hosts; the keys load only when a session starts, so this
  session rendered locally.

## The episode 5 look (saved 2026-12-06)
The user: "I love the details in this video, and how different colors are there." The recipe to reuse it is in `notes/LOOK_EP05.md`; the code is `src/episodes/ep05x/film.js` at commit `1dfffc9` on branch `claude/ep05-the-clock`.

## Pacing for episode 6
The user (2026-12-06): "the video pacing is still not good in my opinion. we will need to work on it in the next video."
Episode 5 final, measured from `src/episodes/ep05x/timeline.json`:

| | Episode 5 | Viral references (`notes/playbook.md`) |
|---|---|---|
| Length | 1:47 | about 1 min (the user's target; 1-2 min allowed) |
| Words | 303 | about 250 for a minute |
| Overall rate | 2.82 words/s | 4.0-4.5 words/s |
| Rate inside speech | 4.35 words/s | 4.0-4.5 (fine) |
| Silence | 37.7 s (35% of the video) | |
| Pauses over .4 s | 36, adding up to 24.8 s | about 18% of sentence gaps at .45 s or more |

So the voice itself is fast enough. The slowness comes from the pauses (the tension holds, chapter pauses and word holds added on 2026-12-06 stack up) and from a script that is about 50 words too long.

Before building episode 6:
- Ask the user what feels slow (the pauses, the story length, or the cuts) and show options.
- Start from a script of 230-260 words.
- Allow at most 3-4 holds over .5 s in the whole video.

