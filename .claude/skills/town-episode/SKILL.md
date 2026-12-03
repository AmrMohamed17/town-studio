---
name: town-episode
description: Produce one new "In this town..." blocky-3D story reel (1080x1920, about 90-100 s) end to end in this repo - story, script, narration, shots, sound, render, evaluation, delivery, publishing notes and commit. Use whenever the user asks for a new video/episode, the daily video, or to remake/improve an episode.
---

# Make one episode

**Read first:**
- `notes/RECIPE.md`: the exact approved recipe, with every command and setting, and the table of mistakes;
- `notes/STATUS.md`: decisions and history;
- `notes/playbook.md`: story and pacing numbers from the viral references.

The approved way is **episode 1's recipe** (and episode 2 version c, which copies it):
- the voice is Gemini Puck at tempo 1.07;
- the picture is episode 1's engine and shot grammar;
- the sound is episode 1's mix script, delivered **without music** (voice plus sound effects).

Never swap in a new engine, voice provider or music source on your own. Episode 2 was rejected twice for that.

The user prefers **clarifying questions before acting**: ask with concrete options and a recommendation. When the user rejects something, ask what exactly is wrong before redoing it.

## 0. Setup
`bash tools/setup.sh`.

**Gemini key:**
- Ask for it with the secure credential form: host `generativelanguage.googleapis.com`, header `x-goog-api-key`.
- Then call `python tts2.py - out.wav`.
- Never put the key in chat or in the repo.
- The free tier allows about 10 TTS requests a day.

## 0b. Match the last approved episode (required)
Run `tools/match_episode.py` (RECIPE section 0b) after the voice, after the mix and on every preview. Re-record acts, rescale effects and add
movement until it prints ALL MATCH. Nothing goes to the user before that.

## 1. Story
Read `scripts/HOW_TO_WRITE.md` first. It has the 12-beat template sized for our voice (about 300 words for 90-95 s) and examples from the 18 viral scripts in `scripts/viral/`.

Follow `notes/playbook.md` section 1 and the beat template in `notes/refs/batch02/reports/script.md`:
- an "In this town, ..." hook by 3.5 s;
- stakes by 8 s;
- 3 examples;
- "But me..." by 15 s;
- a loved one at stake;
- a plant paid off later;
- "Until one day...";
- escalation with a countdown;
- a question at 55-65%;
- the twist at 68-78%, reusing the rule's own words;
- **the protagonist acts in the climax**;
- a resolving ending, never a threat to the viewer.

Pitch 3 premises and let the user pick, then get approval on the script before recording. The user liked about 90 s (episode 2: 28 beats, 307 words). The premise must be original. No slurs and no gore.

## 2. Script file
`narration2.json` holds:
- `beats`: `{i, sec (A-E), text}`, one idea per beat;
- `styles`: one per act, in episode 1's wording. Every act says "fast-paced" and "minimal pauses"; RECIPE section 2 has the episode 1 and episode 2 styles;
- `build`: `{"gap": .24, "act_gap": .55, "cap": .26, "thr": -38, "holds": {"<question beat>": .6}}`.

## 3. Voice
Steps (RECIPE section 2 has the full commands):
1. Record: `tts2.py` with Puck.
2. Align: `.venv/bin/python align2.py`. Aim for ≥97% coverage and similar words/s per act.
3. If one act is slow or wrong, re-record only it (`ACTS=E`) and splice it in with `tools/splice_act.py`.
4. Build: `build_vo2.py <tag> 1.07`.
5. Level: `level_vo.py`.
6. Copy the take, its alignment, `vo.wav` and `timeline.json` into `episodes/epNN/` and `src/episodes/epNN/`.

Do not speed up past 1.07. Do not time-stretch per act.

## 4. Picture
Copy `src/episodes/ep03/film.js` (RECIPE section 3b: contrast grade, faces dimmed in the dark, the sun following the camera, rewind helpers, the overlap allow-list). It holds episode 1's renderer and look, plus helpers:
- `S`, `F`, `C`, `wt`, `spk`, `put`;
- `inPocket`, `meV` (palm staging), `purseOn`, `crowdAt`;
- the hinged vault door.

Replace the cast and shots, then register the episode in `src/Root.tsx` as `Film`/`FilmSmall`.

**Rules** (details in RECIPE section 3):
- about one shot per sentence;
- every place opens wide;
- whole bodies with the set around them;
- about 5 head-and-shoulders close-ups at most;
- no giant faces, no macro shots, no overlays;
- episode 1 captions (`ep1Captions: true`).

**Sizes:** adults .8-.86, kids .6-.66, a "3-inch" hero .3, one inch .12. Tiny characters always appear next to something normal-sized.

**Before rendering:**
- Print the word table and key every cut to a verified word index.
- Run the glitch checklist: contact sheets at 0.08, 0.5 and 0.92 of every shot (`EP=epNN node tools/sheet.cjs <pos> 0 120`), and look at every tile. Watch for lamp posts, trees, ropes, walls, the camera inside geometry, faces turned away or covered by an arm, hidden hands and passers-by in front of the subject.
- Run `node tools/overlap.cjs epNN 0.1 0.02` until it says "no overlaps" (the user saw people pass through each other and a dog inside a man's leg). Declare intended contact per shot with `{ allow: [[a, b]] }`.

## 5. Sound
1. `node tools/shots_json.cjs epNN`.
2. Copy `audio/mix_ep03.py` (the latest) to `audio/mix_epNN.py` and rewrite only the cue sheet: shrink and growth stretches on words, a few booms in pauses, ticks, risers before the twist, chimes, the heartbeat in danger, footsteps on walking shots, ambience by set.
3. `NOMUSIC=1 .venv/bin/python audio/mix_epNN.py`, then `bash audio/norm.sh audio/mix_raw.wav public/epNN_mix.wav`.

Do not touch the voice chain, ducking or levels; they are episode 1's.

**Checks:**
- -14 ±0.5 LUFS;
- band balance near episode 1 (`tools/eval/sound_bright2.py`);
- no boom or cue on a spoken word.

Every sound must be CC0 or public domain and listed in `audio/CREDITS.md`.

## 6. Render, check, deliver
1. FilmSmall preview (about 14 min). Check duration, loudness, `blackdetect` (must find none) and a frame strip.
2. Send it to the user and ask.
3. Fix what they name.
4. Render the final `Film` at `--crf=18` (about 50-55 min).
5. Audio-only changes: swap the track with ffmpeg, without a re-render.

The rubric evaluator (`town-evaluate`) is optional now: the user's judgement leads, though the bar remains ≥85% and better than the last episode.

## 7. Save and publish
1. Update `notes/STATUS.md` (the episode log row, decisions, what the user said).
2. Write captions and settings per platform following `notes/PUBLISHING.md`.
3. Commit and push. Never commit rendered videos or keys.
