# The approved recipe: how episodes 1 and 2 were made

This is the way of working the user approved. Read it before any episode work, together with `notes/STATUS.md` (decisions and history) and `notes/playbook.md` (numbers from the viral references).

**The one rule above all:** when the user says "like episode 1", reuse episode 1's actual files and settings from this repo: the engine, the voice script, the mix script and the music. Do not invent a new engine, a new voice provider or new music. Episode 2 was rejected twice for doing exactly that (see "Mistakes" at the end).

The user's standing preference is to **ask clarifying questions before acting**. Use the question tool and give concrete options, each with a recommendation. When the user rejects something, ask which part is wrong before redoing it.

---

## 0. Setup (fresh session)

```bash
bash tools/setup.sh
```

This installs ffmpeg, the npm packages, `.venv` (faster-whisper, numpy, scipy, soundfile, librosa, yt-dlp, opencv, pillow), Playwright and the listening skills. Run Python tools with `.venv/bin/python`.

**Gemini key (voice):** never in the repo, never in chat.
- Preferred: a **Network secret** on the environment, added by the user (environment menu in the title bar → Edit → Network secrets):
  - host `generativelanguage.googleapis.com`;
  - header `x-goog-api-key`, with no prefix.
  - The secure credential form (`request_credential`) refuses this header (2026-12-02), so ask the user to add it in settings. It works within seconds, no restart.
  - Then run `python tts2.py - out.wav`. The `-` means the proxy injects the key.
- Alternative: a key file outside the repo, `python tts2.py /path/to/gemini.key out.wav`.

**Free-tier limit:** `gemini-3.8-flash-tts` allows about 10 requests per day. One full take is one request, so record each take once and keep it.

**Rendering:**
- Remotion uses headless Chromium with SwiftShader (`remotion.config.ts`).
- Always pass `--timeout=300000 --concurrency=3`. The first load takes more than 30 s.
- Render times on the cloud machine:
  - FilmSmall (540x960): about 14 min;
  - Film (1080x1920, crf 18): about 50-55 min.

---

## 0b. Match the last approved episode (required, from 2026-12-03)

The user: "find a way that each video is exactly the same in animation and sound". Docs alone let episodes drift (episode 4 v2 came
out with a deeper last act, 4 dB louder effects and 27% less movement). So every new episode is measured against the last approved one:

```bash
.venv/bin/python tools/match_episode.py ep03 epNN out/ep03_look2_draft.mp4 out/epNN_preview.mp4
```

- **Voice** (after `level_vo.py`, before any picture work): words/s, syllables per speech-second, pitch median and range, pauses,
  and pitch and pace **per act** against the same act of the reference. Keep re-recording acts (`ACTS=DE`, splice from that act on)
  until every row passes. Use the reference's act styles word for word; a tense countdown belongs in act D, not E (in act E it pulled
  the voice down to 103 Hz against 152).
- **Mix:** loudness, band balance, and the effects level between lines. Scale the effects gain in the mix script until it passes.
- **Picture** (on the preview): cuts per minute, motion inside shots (within 15%), brightness, saturation, contrast.
- The reference is the last episode the user approved; update it when a new one is approved.
- Nothing goes to the user until it prints ALL MATCH.

## 1. Script

The full guide is `scripts/HOW_TO_WRITE.md`; the viral reference scripts are in `scripts/viral/`.

Story rules come from `notes/playbook.md` and the `town-episode` skill:
- an "In this town..." hook;
- 3 examples, then "But me...";
- a plant, the inciting event, a question;
- the twist reusing the rule's own words;
- the protagonist acting in the climax;
- an ending that resolves the story.

Episode 2 was 28 beats and 307 words, about 95 s (the user asked for "about 90 secs").

`narration2.json` holds:
- `beats`: `{i, sec (act A-E), text}`;
- `styles`: one per act;
- `build`: the pause settings (see section 2).

Keep the approved file in `episodes/epNN/narration2.json`.

## 2. Voice: Gemini TTS, voice Puck (exactly as episode 1)

The user rejected the alternatives:
- ElevenLabs (Chris);
- Gemini Achird sped up 12%.

They accepted Puck with episode 1's settings.

**1. Styles, one per act, in episode 1's wording.** Episode 1 used:
- A: "teenage boy telling a creepy story to a friend, fast-paced, energetic, matter-of-fact, minimal pauses"
- B: "uneasy and confiding, fast-paced, minimal pauses"
- C: "quiet and tense, close to the mic, fast-paced, keeps moving, minimal pauses"
- D: "quiet, cold realization, fast-paced, keeps moving"
- E: "calm and sinister, speaking directly to the listener, steady brisk pace"

Episode 2 used:
- A: "teenage boy telling a funny story to a friend, fast-paced, energetic, matter-of-fact, minimal pauses"
- B: "amused and a little embarrassed, fast-paced, minimal pauses"
- C: "tense and worried, close to the mic, fast-paced, keeps moving, minimal pauses"
- D: "emotional realization, voice full of feeling, fast-paced, keeps moving"
- E: "warm and proud, smiling, fast-paced, energetic, minimal pauses"

Every act keeps "fast-paced" and "minimal pauses". The first episode 2 take had E as "warm and proud, smiling, steady brisk pace": it came out at half the syllable rate (2.5 words/s), so act E was re-recorded.

**2. Record** one full take:

```bash
python tts2.py - audio/narr2_X.wav
```

This is model `gemini-3.8-flash-tts`, voice `Puck`, 24 kHz mono.

The take **must** be named `audio/narr2_<tag>.wav`. `build_vo2.py <tag>` reads that name and `audio/align2_<tag>.json`. Episode 3's first build failed silently because the take was named `narr3_a.wav`, and the old timeline was copied by mistake. After every build, check that the printed `total` and the timeline's duration are the new ones.

**3. Align** with Whisper word times:

```bash
.venv/bin/python align2.py audio/narr2_X.wav X
```

It prints coverage (aim for ≥97%) and words/s per act. Check that no act is far slower than the others.

**4. If one act is off**, re-record only that act and splice it into the pause before it (any act: a middle act keeps the rest of the take, joined in the pause before the next act; episode 4 re-recorded act B):

```bash
ACTS=E python tts2.py - audio/narr2_XE.wav
```
```bash
.venv/bin/python tools/splice_act.py audio/narr2_X.wav audio/align2_X.json audio/narr2_XE.wav E audio/narr2_X2.wav
```
```bash
.venv/bin/python align2.py audio/narr2_X2.wav X2
```

**5. Build** at episode 1's tempo with episode 1's pauses:

```bash
.venv/bin/python build_vo2.py X2 1.07
```

The `build` block in `narration2.json`:

```json
{"gap": 0.24, "act_gap": 0.55, "cap": 0.26, "thr": -38, "holds": {"<question beat>": 0.6}}
```

- `gap .24`: the pause between sentences (episode 1's default);
- `act_gap .55`: the pause at act changes;
- `cap .26`: the maximum pause inside a sentence;
- the hold sits before the twist.

Never time-stretch per act and never slice word by word. Only pauses change, and tempo 1.07 applies to the whole take.

Do not rely on the old no-`build` mode. It applies episode 1's per-beat-number pauses, which are wrong for any other script.

**6. Level and save:**

```bash
.venv/bin/python level_vo.py
```

This matches every line on the 1-4 kHz band. Then copy the results into the episode folders:
- `timeline.json` → `src/episodes/epNN/timeline.json` and `episodes/epNN/`;
- the takes, the `align2_*.json` files and `audio/vo.wav` → `episodes/epNN/audio/`.

Episode 2 result:
- 95.6 s, 307 words;
- 3.43 / 3.26 / 3.05 / 3.10 words/s by quarter (flat to the end);
- all lines within 3 dB.

## 3. Picture: episode 1's engine and shot grammar

**Template:** copy `src/episodes/ep03/film.js` (section 3b; episode 2's `ep02c/film.js` before it) (episode 1's renderer setup plus the ep02c helpers) into `src/episodes/epNN/film.js`, then replace the cast and the shot table.

Register the episode in `src/Root.tsx` as `Film`/`FilmSmall`, and keep older episodes under their own ids (`Ep02bSmall`, `Ep01`, ...).

Leave these as episode 1 has them:
- `WebGLRenderer` with PCF soft shadows;
- NeutralToneMapping, exposure 1.1;
- bloom (.35, .55, .82) created, then set per frame to [.2, .45, 1.05];
- camera fov 35, motes per set;
- unlit cartoon faces (MeshBasic);
- captions from `src/Episode.tsx` with `ep1Captions: true`: lowercase, white, 74 px, black 13 px stroke, 70.5% down the frame;
- no overlays, no grade passes.

**Sets:**
- from `src/engine/world.js`:
  - `makeTown({rule, welcome})`: main street along z at x=0, sidewalks at x ±4.4 (y .05), houses at x ±11.2, the rule sign at (-5.4, -34), the town hall at z -78;
  - `makeKitchen`, `makeClassroom`;
- from `src/episodes/ep02b/sets.js`:
  - `makeLobby`: vault door at z -5.72;
  - `makeVault`: 6x6 room;
  - `makeSchool`: a hallway with a wall and door at z -4; keep the action at z > 0.
- Props from `src/engine/props.js`.

**Shot grammar (this is what "like episode 1" means for the picture):**
- One shot per sentence, about 1.5-2 s; episode 2 had 55 shots in 95 s. No rapid three-cut bursts.
- Each new place opens with a wide shot, then medium shots.
- Most shots show whole bodies with the street or room around them.
- Close-ups are only head and shoulders of normal-sized characters, about 5 per episode. No giant faces filling the frame, and no macro shots of tiny characters.
- Every shot moves a little: a slow push (`push .1-.14`) or the built-in drift. Lock the camera (`still: 1`) only when something changes size in the shot.
- Use the camera helpers:
  - `F(center, w, h, yaw, pitch, k, o)` frames a box. `yaw` is the direction from the subject to the camera: a character with yaw Y faces (sin Y, cos Y), so a frontal shot uses camera yaw ≈ Y.
  - `C(p0, l0, p1, l1, k, fov)` places the camera directly.
  - `S(b0, b1, from, to, set, mode, fn)` adds a shot. `{w: i}` cuts in the gap before word i of beat b0. Print the word table first (see section 7) and never guess word indices.

**Sizes** (heights are `makeBlocky` `height`; metres = 2.16 × height):
- normal adults .8-.86; kids .6-.66; the mayor .98;
- a 7-foot brother 1.05, with a big pocket (`pocketSize 2.3`);
- the "3-inch" hero .3, about knee height; this keeps tiny characters readable;
- "one inch" is scale .4 of the hero (.12, about a shoe); tiny Mr Pike .22; the vanishing man .12.
- Size props to match: the keyhole plate was scaled 1.8x so a one-inch person fits.
- Small characters appear next to normal people or objects for scale: the hydrant, the fence, a person's legs, a purse, a hand.

**Staging patterns that worked:**
- the hero riding in the pocket: `inPocket()`;
- the tiny hero on a big character's palm, so tiny and giant share one medium shot: `meV()`;
- purses and held objects on the hand that faces the camera: `purseOn(..., 'L')` when the camera is on the character's left;
- a door that really swings on a hinge (`hinge` group) with a dark opening behind it, which hides when shut;
- crowds in an arc facing what they look at: `crowdAt(T, mood, look, dz)`.

**Glitch checklist.** Run it on every shot before rendering:

```bash
EP=epNN node tools/sheet.cjs 0.08 0 120
```
```bash
EP=epNN node tools/sheet.cjs 0.5 0 120
```
```bash
EP=epNN node tools/sheet.cjs 0.92 0 120
```

Each writes `out/sheet_0_<pos>.jpg`, one frame per shot at the start, middle and end. Look at every tile. Episode 2's glitches:
- a lamp post in front of the subject (street lamps at x ±3.9, z = 17.3, 5.8, -5.7, -17.2, ...);
- the lobby rope and posts crossing the frame (removed);
- the camera inside the vault door: lobby `BOUNDS` z is 5.25, not 5.8;
- a held object on the far hand, hidden by the body;
- a passer-by walking between the camera and the hero;
- a tiny character standing inside a big character's shoe;
- the camera behind a wall, giving a frame of plain wall: the kitchen `BOUNDS` clamp;
- an opening drawn behind the back wall (put it at z -5.8, not -5.97).

For specific moments:

```bash
EP=epNN node tools/frames.cjs t1,t2,t3 300
```

That writes `out/fr_sheet.jpg`.

## 3b. Clean animation (from episode 3; the user asked for better contrast and no bodies passing through each other)

Episode 3 (`src/episodes/ep03/film.js`) is the template from now on. It keeps everything in section 3 and adds the following.

**1. Colour contrast: a final grade pass.** A `ShaderPass` comes after `OutputPass`, in display space:
- contrast around mid-grey, then saturation, a vignette and a tint;
- per look, in `GRADES`, as [contrast, saturation, vignette, tint]:
  - day `[1.16, 1.14, .2, [1,1,1]]`;
  - storm `[1.2, .92, .3, [.94,.98,1.06]]`;
  - flashback `[1.08, 1.0, .25, [1.08,1.0,.86]]`.
- A shot picks its look with `S(..., fn, { look })`. The default is `storm` for mode `dusk`, otherwise `day`.
- Give each character a colour that differs from the set behind it: no green on the lawn, no blue in front of the blue house.

**2. Dark scenes:**
- **Faces:** unlit cartoon faces stay full white and look like glowing eyes in the dark. Dim them with the blocky property `faceDim` (.62 in the storm). The render loop sets `c.faceDim` per shot mode.
- **Bloom:** in the storm the threshold is 1.3, so only the deliberately bright things glow (wrist bands at `buttonGlow` 2+). Windows stay at emissive .45.
- **Rain:** draw it around the midpoint between the camera and what it looks at, not on the lens (otherwise wide shots haze over). 700 streaks, colour `#a9b8cf`, opacity .3.
- **Fog:** storm fog near 70, far 220. Closer fog washes the frame out.

**3. Lighting everywhere.** `makeTown`'s sun shadow box is only 84 m wide and was fixed at the middle of Main Street. `F()` and `C()` now record what the camera looks at (`FOC`), and the render loop moves the sun and its target there every frame. Without this, a set away from the centre (episode 3's house at z 45) has no shadows.

**4. No bodies passing through each other.** Run the overlap checker after every change to positions or poses:

```bash
node tools/overlap.cjs ep03 0.1 0.02
```

- **What it does:** for every shot it renders a frame every 0.1 s and tests every box of every body (each character, the ladder, the car) against every other body. It reports any overlap deeper than 2 cm as shot, time, pair and depth. Exit code 1 means something was found.
- **The film must return `bodies()`:** the visible bodies by name (see the end of `ep03/film.js`).
- **Intended contact is declared per shot:** `S(..., fn, { allow: [['dad', 'me'], ['dad', 'ladder']] })`. Use it for hugs, holding a child, standing on or gripping a ladder, and high fives. Everything else must reach "no overlaps" before rendering.
- **What it found in episode 3**, and the fixes:

  | Overlap | Fix |
  |---|---|
  | The car drove 34 cm into Mr. Lopez | Stop it short |
  | Dad stepped onto the ladder through me | Move my spot |
  | The falling ladder clipped Dad hanging beside it | Move the ladder 0.75 m to one side |
  | Running neighbours' swinging arms | More space between runners |
  | Two people walking side by side at 0.85 m | Use about 1.1 m |
  | Someone standing on the fallen ladder | Move them |

- **When it flags something odd, look at the parts.** Use `node tools/overlap_debug.cjs ep03 47.57 grey lady`: it prints the bodies' positions at that time, then the boxes that intersect. Episode 3's "13 cm between people 1.5 m apart" turned out to be running arms reaching forward.

**5. The rule visible in every shot.** Blocky `spec.button` adds a glowing band round the left wrist, visible from every side; a small box only showed from one angle.
- State `button` sets the colour (blue `#35b8ff`, used gray `#8a9099`) and `buttonGlow` the brightness (above 1 makes it bloom). `blink(T)` makes it blink.
- `spec.floaties` adds arm floaties, shown with state `floaties: true`.

**6. Poses and cameras that went wrong, and the fixes:**
- **Raising a wrist "to show it"** (`armL [-1.75, …]`) covers the face. Use `SHOW = { armL: [-1.15, -.4] }` (chest height).
- **Faces need the camera in front of them.** Work it out before writing the shot: a character with yaw Y faces (sin Y, cos Y), and the camera direction must be within about 45° of that.
  - Someone working on a ladder faces the wall. For dialogue, turn them (`dadTurn`, one hand on the ladder) or hang them by one hand turned out from the wall (`hang1`). Never place the camera between a character and a wall less than 3 m behind them.
  - Someone holding a ladder faces the ladder. The camera goes three-quarters in front, on the open side.
- **Trees, lamp posts and walls:** the yard tree blocked four shots. Stage street scenes in open stretches, and check every tile at three positions per shot (section 3).
- **When a position moves**, re-aim every camera that framed it. Use the named spot (`ME_L`, `MEY`), not copied numbers.
- **A pull-back must stay on our side of the street:** episode 3's first version ended inside the neighbour's lawn.

**7. Undo / rewind.**
- `rw(k, kp, speed)` maps the shot clock so that the story runs forward until `kp`, then backwards. `rewinding(k, kp)` is true while it runs back.
- `blueWash(true)` tints the frame blue meanwhile.
- In the mix, `rewindfx(dur)` (a tape-rewind sweep) and `click()` go on the press, and `makeRain` takes direction +1 so the rain flies back up.

**8. Sets built for the action.** The town's houses are random, so build the house the story needs, with known sizes (`src/episodes/ep03/sets.js`):
- an eave gutter with a bendable piece, an antenna and an above-ground pool;
- a ladder group that leans, shakes and falls about its base;
- `homeW()` converts house-local coordinates to world.

**Order of checks before every render:**
1. The word table.
2. Contact sheets at 0.08, 0.5 and 0.92.
3. `tools/overlap.cjs`: no overlaps (with `touch` for hands on props; section 3d).
4. Frames of any shot you changed: is every face visible, and does no arm cross it?

## 3c. Look 2: the soft studio look of the top reels (from episode 3; the user's reference reel r13)

The analysis is in `notes/refs/r13_look.md`. Episode 3 is the template; copy these pieces into every new episode.

**1. Renderer:** `makeLook2(renderer, cam, W, H, { exposure, envIntensity, toneMapping, ao })` from `src/engine/look2.js`.

The passes, in order:

| Pass | Settings | What it gives |
|---|---|---|
| RenderPass | | the scene |
| GTAO | radius .45, blend .7 | soft contact shading |
| Bokeh | focus set per frame, aperture .0018 for close shots, .0006 past 12 m | the subject sharp, the background soft |
| Bloom | .15 / .45 / 1.1 by day; .3 / .45 / 1.3 in the storm | a mild glow |
| OutputPass | | |
| Grade | contrast 1.07, saturation 1.06, vignette .3 | |

- **Environment light:** a RoomEnvironment through PMREM becomes `scene.environment`: intensity .5 by day, .25 in the storm.
- **Shadows:** VSM, radius 7, map 2048, shadow box ±22 m following the camera.
- **Tone mapping:** Neutral. AgX and ACES were tested and looked grey and washed out.
- **Per shot:** `L.setScene(scene, env)`, `L.focus(FD)` (FD is the camera-to-subject distance, which `F()` and `C()` now record), `L.gradeSet(...)`, then `L.render()`.

**2. Old lights turned down.** The town's hemisphere light runs at 0.5× its old value, because the environment light now does the fill. At full strength everything went milky.

**3. Sky.** Draw the sky as a flat screen-space gradient (`scene.background`), and hide the sky dome and the cloud sprites. The ambient-occlusion pass turned the dome and clouds into brown smudges. Gradients:
- day `#8fbde8` → `#cfe0ee` → `#ffe3c2`;
- morning `#a9d2f2` → `#dcecf6` → `#fff1dc`;
- storm `#2e2c4e` → `#5c4a6e` → `#b57a78`.

**4. Characters:**
- Set `BLOCKY.round = 2.6` before building the cast: rounded blocks, capped at 24% of the smallest side.
- Give every character `cuff` (a slightly darker or contrasting colour) and `hem`.
- Faces stay unlit drawn faces; in dark scenes use `faceDim` (section 3b).

**5. Framing (like the reference):**
- Mostly medium shots at eye level: centre on `cast.X.anchor('face')` minus .3 m, w about 1.3, pitch 0.
- Two-shots at eye level: w about 2.3.
- One high establishing shot over the rooftops to open a place, e.g. `C([10,15,2], [1.5,0,-12], …, 50)`.
- Wide shots only for action that needs the space (the car, the ladder falling).
- Check what is between the camera and the subject: street lamps stand at x ±3.9, z = 17.3, 5.8, -5.7, -17.2, -28.7; benches, mailboxes, trees.

**6. Poses:** show a wrist with `SHOW = { armL: [-.95, .28] }` (forward and down, slightly out). A horizontal "wing" arm and an arm across the face both looked wrong.

**7. Captions:** from episode 5 on, the house style "Toy Block" (`brand/CAPTIONS.md`): `makeEpisode(createFilm, TL, KEYWORDS, { blockCaptions: true })`. The look-2 settings below are kept for re-renders of episodes 3-4.
- `makeEpisode(createFilm, TL, {}, { look2Captions: true })`.
- UPPERCASE, Poppins 900 at 78 px (1080 wide), a 12 px black outline, top at 58%.
- Chunks break at punctuation or after 3 words.
- The yellow word (`#ffd84a`) is the chunk's last word that is not a filler word.

**8. Speed:**
- Look 2 costs about 3× per frame on the cloud machine.
- `tools/overlap.cjs` sets `window.NO_DRAW`, so the film returns before drawing. The full check takes about 5 s instead of 10+ minutes; keep that early return in new films.

**9. Test new looks side by side before committing to one.**
- The film reads `window.LOOKV` (tone mapping, exposure, hemi, env, sun, ao).
- A small Playwright script renders the same frames with each variant and stacks them; use `node tools/look_variants.cjs ep03 '[{"tm":"neutral"},{"tm":"agx"}]' 4.0,8.4`.
- Pick the variant by eye.

## 3d. Hands on objects (from episode 3; the user: "hands are inside the objects")

**1. Reach.** `cast.X.reach(side, worldPoint)` (blocky) returns the `[x, z]` arm angles that point that arm at the point, so the hand lands on it, plus `dist` and `len` (out of reach when dist > len).
- Call it after the character is posed.
- In a film, `grab(who, [['L', p], ['R', q]])` applies both hands.
- Grip points come from the object's own transform (`ladder.localToWorld(...)`), so hands stay on it while it shakes or moves.

**2. Blocky characters are wider than thin props.** Shoulders about ±0.5 m and hips about ±0.35 m, against ladder rails at ±0.24 m. So:
- **Hold from the outside:** clamp the rails on their outer faces, with the hand centre at rail + half the widest arm block (the cuff) + 1 cm. Hands inside the rails put the arms through the rails.
- **Climbing:** stand in front of the ladder, 30 cm out along its facing direction, tilted parallel to it (`onLadder`). Toes reach the rungs and the hands clamp the rails between two rungs (`dadOnRails`).
- **Holding the foot:** stand at the foot facing it, with the hands on the rails 0.8 m up (`meHold`).
- **Hanging from an edge:** hands rest on top of it (grip about 0.15 m above the gutter), with the body just in front of the wall.
- **Talking while holding on:** turn the upper body and head toward the side of the free arm, hold with the far hand, and put the camera on the free side at head height. From below, or on the holding side, the raised arm hides the face.

**3. The overlap checker is precise.**
- `tools/overlap.cjs` uses oriented boxes (three's OBB) that turn with every part. World-aligned boxes made a leaning rail fill the whole space under the ladder.
- Depth is the largest equal shrink at which two boxes still intersect.
- Per shot:
  - `allow`: pairs whose contact is not checked at all (hug, holding a child, a high five);
  - `touch`: pairs that may meet only through hands (up to 3.5 cm, resting on the surface) and shoes (up to 7 cm, a toe on a rung). Any other part reports.
- Props are bodies too: the ladder, the car and the gutter (`bodies()` in the film).
- Blocky parts are named `hand` and `shoe` for this.
- `node tools/overlap_debug.cjs ep03 <t> dad ladder` lists the intersecting parts with their centres and sizes.

**4. Build props with the right axes.** A leaning ladder's rails must be side by side along the wall (local z when it leans about z). Episode 3's first ladder had its rails one behind the other, so the climber stood inside it.

## 4. Sound: episode 1's mix recipe

Copy the previous episode's mix script (`audio/mix_ep02c.py`, itself built from episode 1's `audio/mix.py`) to `audio/mix_epNN.py` and rewrite only the cue sheet. First export the shot list:

```bash
node tools/shots_json.cjs epNN
```

This writes `episodes/epNN/shots.json`, which the ambience beds and footsteps follow.

**Delivered version: voice plus sound effects, no music.** The user asked to remove the music after hearing it. Leave music out unless the user asks for it. Run the mix with `NOMUSIC=1` (the script supports it); it writes `audio/mix_raw.wav`. Then normalise:

```bash
NOMUSIC=1 .venv/bin/python audio/mix_epNN.py
```
```bash
bash audio/norm.sh audio/mix_raw.wav public/epNN_mix.wav
```

`norm.sh` is two-pass loudnorm to -14 LUFS / -1.5 dBTP, 48 kHz.
Options (episode 5 on): `TP=-2.2` leaves headroom so the AAC encode stays under -1.5 dBTP, and `PRE='acompressor=threshold=-22dB:ratio=1.6:attack=20:release=250:makeup=1'` brings LRA under 3:

```bash
TP=-2.2 PRE='acompressor=threshold=-22dB:ratio=1.6:attack=20:release=250:makeup=1' bash audio/norm.sh audio/mix_raw.wav public/epNN_mix.wav
```

Before any render, also run `node tools/clearance.cjs epNN` (it must say "clear"): it flags shots whose camera is blocked by a wall, a prop, a railing or a body.

**Chain (unchanged from episode 1; do not retune it):**
- **Voice:**
  - high-pass 80 Hz, plus 33% of a 7.5 kHz high-pass added back for air;
  - compressor: threshold .06, ratio 3 (a 10 ms / 150 ms envelope);
  - normalised to peak .8.
- **Effects and ambience:**
  - summed, reverb 0.22 wet;
  - ducked under the voice by `1 - .85 * clip(voice_env / .03)`;
  - mixed in at 0.42.
- **Music (only if wanted):**
  - a CC0 track, RMS-normalised to -13.8 dB;
  - ducked by `1 - .5 * clip(voice_env / .03)`, mixed in at 0.2;
  - a 2 s crossfade at act C;
  - a hard drop to 15% on the twist word for 1.6 s, then a 1.2 s return.
  - Episode 1: "Echoes of the Past" (music box) for A-B, "Creepy Ambient Loop" for C-E.
  - Episode 2: "Echoes of the Past" for A-B, then "Emotional Piano" (solo) by Centurion_of_war.
- **Final:** a 30 ms fade-in, a fade-out over the last .45 s, peak normalised to .96, then `norm.sh`.

**Cue sheet** (episode 1's synthesized instruments live in the script):
- `stretch()`: episode 1's shadow-growth sound. Played falling (`up=False`), it is episode 2's shrink sound, 0.35-0.6 gain, placed on the word.
- `boom()`: a few big moments only. Never on a spoken word: episode 2's vault slam sits in the pause after "vault".
- `whoosh()`: section changes and about 30% of cuts, at 0.07.
- `tick()`: clocks and timers.
- `riser()`, plus a reversed cymbal, 2 s before the twist.
- `chime()`, `bell()`: small reveals; a warm bell chord on the twist and the last word.
- `knock()` / Kenney impacts: thuds.
- The CC0 heartbeat at 0.35-0.45, once per second, during danger.
- The CC0 dog bark.

**Ambience by set** (from `shots.json`):
- town: birds 0.28, wind (low-passed noise at 500 Hz × .05), the playground recording high-passed at 150 Hz × .07;
- school: playground × .09 plus room tone;
- indoors: room tone (low-passed noise at 220 Hz × .03; × .045 in the vault);
- crowd shouting and cheering: band-passed murmur plus the playground recording.

**Footsteps** on every walking shot (Kenney concrete or wood):
- normal 0.34-0.5 s apart at 0.2-0.35;
- a big character 0.48 s, low-passed at 900 Hz × 1.3;
- tiny characters 0.18 s, high-passed at 1.5 kHz.

**Checks:**
- **Loudness** with `ffmpeg -i <mix> -af ebur128=peak=true -f null -`: I -14 ±0.5, LRA ≤3.
- **Band balance:** compare to episode 1 with `.venv/bin/python tools/eval/sound_bright2.py <mix>`. Episode 1 reads 60-250 Hz -4.6 | 250-1k -4.5 | 1-4k -9.5 | 4-8k -11.6 | 8k+ -10.1 dB; episode 2 reads -5.6 | -3.0 | -8.7 | -12.1 | -13.4.
- **Effects on words:** compare the mix to the voice per word. A word more than 2.5 dB above the median that sits next to a boom or a cue means the cue must move to a pause.

Every source must be CC0 or public domain and listed in `audio/CREDITS.md`.

## 5. Render and deliver

1. Preview:

```bash
npx remotion render src/index.ts FilmSmall out/epNN_draft.mp4 --props='{"audio":"epNN_mix.wav"}' --timeout=300000 --concurrency=3 --log=error
```

2. Check the file:
   - duration;
   - `ebur128` loudness;
   - `blackdetect`, which must find 0 black spans;
   - a frame strip: `ffmpeg -i x.mp4 -vf "fps=1/4,scale=135:240,tile=8x3" -frames:v 1 strip.jpg`.

   Then send it to the user, list what changed, and ask.
3. On approval, render the final:

```bash
npx remotion render src/index.ts Film out/<title>_1080x1920.mp4 --props='{"audio":"epNN_mix.wav"}' --crf=18 --timeout=300000 --concurrency=3 --log=error
```

4. An audio-only change needs no re-render. Swap the track:

```bash
ffmpeg -i video.mp4 -i new_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest out.mp4
```

5. Never commit rendered videos (`out/` is ignored) or keys. Commit and push everything else.
6. The 1080p final can also be rendered on AWS Lambda; see section 5b.

## 5b. Rendering on AWS Lambda (episode 3 final, 2026-12-02)

Local 1080p renders of look 2 take 10+ h, so the final goes to Remotion Lambda. One-time AWS setup: `notes/aws/SETUP.md`.
The AWS project only allows **eu-north-1** (us-east-1 is blocked by the project's service control policy).
The account allowed **10 concurrent Lambdas** at first; on 2026-12-06 a 31-Lambda render (600 frames, `--frames-per-lambda=20`) ran without throttling in 3 min 20 s, and `npx remotion lambda quotas` reports 1000. The user (2026-12-06): the account allows **1000 concurrent Lambdas**. Render a whole episode in ONE call with `--frames-per-lambda=20` (about 150 Lambdas; Remotion allows at most 200 per render) instead of sequential parts. **3008 MB** per function (10240 is refused).
`policies validate` reports failures in eu-north-1 even though real calls work; a short test render is the real check.

```bash
npx remotion lambda functions deploy --region=eu-north-1 --memory=3008 --timeout=900 --disk=4096
npx remotion lambda sites create src/index.ts --site-name=town-studio --region=eu-north-1   # re-run after any code change
```

Render in sequential frame ranges of 280 frames: 8 renderer Lambdas x 35 frames, plus the main Lambda, makes 9 of the 10.
Keep one slot free: with 9 renderers (10 in total) the CLI's progress call hit "Rate Exceeded" and lost the render.
The render itself finished, and its `out.mp4` was fetched from S3 under `renders/<id>/`.

```bash
npx remotion lambda render <serve-url> Film out/parts/part_0315.mp4 --region=eu-north-1 \
  --props='{"audio":"ep03_mix.wav"}' --gl=swangle --crf=18 --timeout=300000 \
  --frames=315-594 --frames-per-lambda=35
```

- **`--timeout=300000` is required.** With the default 30 s per frame, the first test failed at frame 18.
- **Speed:** about 11.2 s per frame on 3008 MB, so 35 frames take about 430 s per Lambda (the hard limit is 900 s).
- **Time and cost:** each batch takes about 7.3 min and costs about $0.13. The whole film (2828 frames, 10 batches) took about 73 min and cost about $1.35 by Remotion's estimate.
- **Joining the parts:** strip each part's audio first, or the concat leaves about 11 ms gaps per part, and `-shortest` then cuts the last frames.
- **Audio padding:** the mix is 18 ms shorter than the picture, so pad it with `apad`:

```bash
for f in part_*.mp4; do ffmpeg -i $f -map 0:v -c copy v/$f; done        # video only
(cd v && ffmpeg -f concat -safe 0 -i list.txt -c copy ../video_only.mp4) # list.txt: file 'part_0000.mp4' ...
ffmpeg -i video_only.mp4 -i public/ep03_mix.wav -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 192k -shortest \
  -movflags +faststart out/one_undo_ep03_1080x1920.mp4
```

Check: 2828 frames, 94.267 s, about -14 LUFS, and blackdetect finds nothing.

## 6. Publishing

Captions, settings, posting time and bios are in `notes/PUBLISHING.md`. Brand files are in `brand/`.

## 7. Useful one-liners

**The word table** (beat, act, start time and word indices). Print it before writing any shot or cue:

```bash
python3 -c "import json;t=json.load(open('timeline.json'))
for i,b in enumerate(t['beats']): print(i,b['sec'],round(b['start'],2),' '.join(f'{j}:{w[0]}' for j,w in enumerate(b['words'])))"
```

---

## Mistakes (do not repeat)

| What was tried | User's verdict | Lesson |
|---|---|---|
| ep02 v1: a new "engine v2" with true-scale macro cameras, lit faces, dot-face crowds, overlays (bubbles, timers, height tags) and chasing the rubric score | "completely broken" | Don't replace the look that worked. No overlays. Don't frame tiny people with macro cameras. |
| Gemini Achird voice, tempo 1.12, gaps .11 | "very fast, not natural" | Puck at 1.07 with .24 gaps is the accepted pace. Don't speed up further. |
| ElevenLabs Chris voice | rejected later: "forget about elevenlabs if you didn't use it first time" | Keep episode 1's voice (Gemini Puck). |
| ep02b: synthesized pizzicato music (`audio/music_ep02b.py`), no sound effects | "the music is broken" | Use the real CC0 tracks in `audio/music/` and episode 1's mix script, not new synthesis. |
| ep02b: 62 shots with many giant-face close-ups, macro shots of a .24 hero, three-cut bursts | "the animation is also broken" (sizes, face close-ups, cuts too fast and confusing, glitches) | Section 3: episode 1's grammar, a .3 hero, whole bodies, the glitch checklist at three positions per shot. |
| A version with music | the user asked to remove the music and keep the effects | Default to voice plus sound effects only. |
| A sunset banner with house silhouettes and a moose on orange | "very bad" | The user's logo must stay exactly as given. Brand assets are minimal: white, the logo, dark text (`brand/`). |
| Guessing which word an index points to | cuts and sounds on the wrong words | Print the word table first. |
| A boom (the vault slam) on the words "bank vault" | caught in review | Effects go in pauses, never on words. |
| ep04 v2: deeper last act, louder effects, 27% less motion than episode 3 | "the speed and tone is different again", "the animation is really bad" | Run `tools/match_episode.py` against the last approved episode (section 0b) before showing anything. |
| ep04 first picture draft: interiors framed with `F()` | every room shot showed only a wall | Inside rooms use `C()` with the camera inside the room. |
| ep04 tower: handrails turned with `lookAt` before the tower group was placed | rails stuck out at odd angles | Orient children with local maths (`setFromUnitVectors`) while a set is being built; `lookAt` needs world matrices. |
| ep04 script v2: the question "how do I wake a town that can't hear me?" answered by "I've never heard that bell" | "doesn't make any sense" | Every question is answered by the next line; the reveal arrives inside the action. See the logic check in `scripts/HOW_TO_WRITE.md`. |
| ep04 jokes: "she liked him better that way", "nobody noticed for a week" | "how his date liked him this way? She was asleep with him" | Test every example and joke against the rule: who else is there, and what does the rule do to them? |
| ep04 script v3: "when the bell rings nine, everyone sleeps", but nobody rings it, and nobody rings seven to wake them | "something is missing... who rings it?" | Say who or what triggers the rule and resets it, every time (the tower clock). |
| ep04 script v1: cute examples ("mailmen sleep on their bikes") and 96 s | "boring", "1 min is enough" | Roast-style "this is so you" jokes; about 1 minute for now. |

Even version c was accepted with the note "There are still problems with animation, but it's good for now". Animation quality is the main thing to improve: ask the user which moments look wrong before the next episode.
| ep04 (The Mirror) voice v1: a re-recorded act B dropped a whole sentence ("Every night she peeks under my cloth. I look away."), and `splice_act.py`, trusting a slipped alignment, kept a false start ("Until one mor- Until one morning") | Gemini heard the glitch at 0:32; my whole-track check had passed | Compose takes with `tools/compose_take.py build` (it re-transcribes each source, refuses an act with missing words, cuts only in silence, and lists every word difference). Measure candidate acts with `compose_take.py measure`. |
| ep04 voice v1: the narrator file and the timeline fed to `build_dialogue.py` came from different builds, so cut points landed mid-word | the false start above | Build the narrator-only track and run `build_dialogue.py` in the same step; it now cuts each narrator line at its own speech (breaths ignored) and keeps line edges exact. The narrator-only build is saved in `episodes/<ep>/narrator/`. |
| ep04 voice v1: per-act pitch and pace were measured on the whole multi-voice track, so a slow narrator looked fine | Gemini: "acts C-E hushed and slow" | `match_episode.py` now measures per-act pitch and pace on the narrator's lines only. |
| ep04 voice v1: character lines levelled on the 1-4 kHz band only came out 6 dB louder for a soft child's line; a take began with a breath | measured after Gemini's review | `build_dialogue.py` keeps each character line within 2 LU of the narrator and skips a breath before the first word; `char_cap` shortens gasps inside a line. |
| Gemini voice reviews: right about the glitch, the slow acts and Mom's creaky read; wrong about "Dad +2 dB" (+0.7 measured), "Mom's second line is the old voice" (same take) and "no pause before Crack" (0.45 s was there) | ep04 | Use Gemini as an ear, then measure every claim before acting on it. |
| ep04 voice: acts B-E recorded in one request drifted lower and slower as the story darkened (act D 72 Hz vs 128) | measured with compose_take.py | Record one act per request, each starting from act A's style plus one mood word; then compose with `tools/compose_take.py`. A second free-tier key from the same Google project shares its 10 a day. |
| ep04 Mirror: small camera moves (0.1-0.25 m) and snow/white rooms gave half of episode 3's motion inside shots (7.5 vs 14.3) and +20% brightness | `match_episode.py` on the first full render | In the film, every `C()` travels 3x about its midpoint (`MOVE`), framed shots push .2 and orbit .12, bright sets expose down (town .78, bath .78, kitchen .84); tune with `tools/quickpic.cjs` before rendering. |
| ep04 voice: act styles with an extra mood ("embarrassed", "worried", "eerie") read 10-20% slower | compose_take.py measure | Record acts B, C and E with act A's style word for word. |
| ep04 voice: three Gemini keys from three accounts all hit the same daily limit at the same moment | a request with a fake key still succeeded | The environment's proxy replaces any `x-goog-api-key` with the saved Network secret, so a key passed to `tts2.py` is ignored. To use another account, change the Network secret (host `generativelanguage.googleapis.com`) in the environment settings. |
