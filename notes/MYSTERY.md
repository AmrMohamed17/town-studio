# Mystery-puzzle format (from 2026-12-07)

The user's new format, after an Arabic reference reel ("who is the killer?" puzzle, still AI illustrations, 95 s).
Same channel; English; our blocky 3D look (test first); solved in the same video; no "previous puzzle" recap.

## Decisions (the user, 2026-12-07)
- **Structure:** hook -> crime + two clues -> three suspects, one short interview each (each with a red herring) -> lineup ->
  "Pause. Who did it? Comment before the answer." (3 s) -> the reveal, replaying the clue moments. About 65-75 s.
- **Logic template:** two clues; each wrong suspect fails a different one; only the killer passes both (like the reference).
- **Hook spirit:** "Solve this one, and you're either a genius... or the killer." (ours, not a translation).
- **Sound:** sound effects are fine and wanted here: whooshes on transitions, heartbeat thuds, ambience. Still no music bed.
- **Episode 6 puzzle: "The Island".** A rich man lives alone on a tiny island; the only boat stayed tied up all night and the dock
  has wet footprints (the killer swam); the door was opened with its keypad code (the killer knew it).
  Chef: knows the code, can't swim. Son (fought with his father yesterday): swims, but the code was changed after the fight.
  Family doctor: swims home across the lake every night, was given the new code "for emergencies". Killer: the doctor.

## Voice: a designed Gemini voice, not Puck
- The user: Puck is "really bad" for this format. Gemini cannot clone the reference narrator (Voice Replication needs the
  speaker's own spoken consent), so the voice is **designed** from a description of the reference's delivery.
- Chosen (the user, 2026-12-07): **B_deep_irish**, id `voice_1fo8uomyzdr8` (stored in the user's Gemini account until 2027-12-07).
  Prompt: "A man in his 40s with a deep, low pitch and a smooth, velvety, slightly smoky timbre. A gentle, natural Irish accent
  from Dublin, warm and not exaggerated. Close and intimate mic, calm and confident with a hint of a knowing smile, like a
  late-night mystery storyteller by the fire."
- Delivery style used in the test: "Read at a brisk, gripping pace, about three words per second, with only short pauses
  before key reveals and questions. Emphasize crucial clues and keep a gripping, true-crime narrator persona throughout,
  with a hint of a knowing smile on the hook." Test pace: 2.4 words/s (aim higher in the full take).
- API (no public docs reachable from here; found by probing): create with
  `POST https://generativelanguage.googleapis.com/v1beta/voices`
  `{"store": true, "voice": {"model": "gemini-3.8-flash-tts", "type": "prompted", "display_name": "...", "prompted": {"input": "<description>"}}}`
  -> `{"id": "voice_...", "sample_audio": ...}`. Use it in `v1beta/interactions` as `generation_config.speech_config: [{"voice": "voice_..."}]`
  (the same field tts2.py passes for Puck). Works on the free tier. Delete with `DELETE /v1beta/voices/<id>`.
- Other candidates kept: A_warm `voice_lsg8xe4917ka`, B_deep (American) `voice_m0g7j56o6ud9`, C_crisp `voice_cxqurrjftftw`,
  B_deep_british `voice_azz4ewoxzqzf`.

## Picture test
`src/episodes/ep06/film.js` (5 stills: island at night, dock with wet footprints, study crime scene, interview room, lineup):
`EP=ep06 node tools/frames.cjs 1.5,4.5,7.5,10.5,13.5 540`. A vertical lineup of three needs about 8 m of camera distance
(room depth 12), and the hanging lamp must stay soft or the hands blow out to white.

## The Island script was rejected (the user, 2026-12-07)
"very easy to guess, there is no twist at all, anyone with half a brain can get it." Also: no hard idioms
("can't swim a stroke", "never sends a bill"): plain words only. Two-clue elimination is a checklist, not a puzzle.

## Research: what makes a puzzle actually good (2026-12-07)
- The aha comes from finding that your FIRST READING was wrong, not from reasoning harder (lateral-thinking literature;
  Wikipedia "Situation puzzle": ordinary-looking words that invite the wrong interpretation).
- Passive misdirection: lure the solver into the assumption they must later drop; make the obvious wrong answer the first
  thing people try (game-design discussion). Every detail is used, so nothing is decoration.
- Fair play (Ellery Queen's "challenge to the reader", Christianna Brand, Sayers): every clue is in the text; hide it with an
  innocent reason, among ordinary details, or inside a strong feeling (a joke, a sad line) so attention is elsewhere.
- Best viral logic puzzles (Cheryl's Birthday, the two doors) reason about what OTHER people know, not about objects.
- Overused (avoid): ice weapon, poisoned ice, the surgeon is his mother, the man in the elevator, albatross soup,
  Sunday mail, the dog that didn't bark, "how did you know it was poison/a blow to the head", left-handed, burnt-out candle,
  sunset/power-cut alibis, clean shoes after rain, a background sound in a voicemail (Christie's The Clocks, Hy Conrad).
- Checked as new (no riddle found): a victim who could not speak "calling" for help; dry ground under a car after rain.

## The Silent Call (2026-12-07)
Script `scripts/ours/ep06_silent_call.txt`, doctor rounds in `scripts/ours/ep06_silent_call_doctor.md`.
In tests, gut guesses were mostly wrong (the nephew) and careful passes found the brother. Waiting for the user's approval before recording.

## Episode 7 "The Locked Door" (2026-12-08)
The user (2026-12-08) after episode 6: the twist was good but obvious; make the mystery harder (Agatha Christie and other crime
books), pace the voice by context (a second of silence before a name, excitement, whispers), add good sound effects; "do as you see fit".
- **Research:** 12 viral mystery shorts analysed into `notes/MYSTERY_REFS.md` (hooks, pacing, sound).
- **Puzzle (Christie's narrator trick plus a locked room):** the narrator is the butler and the killer. The fair clue is planted
  early: she once slept through a burglar taking the sheets off her bed, so she could not have screamed. The butler shouted
  "She's screaming! Help!" so the door "had" to be kicked in, reached her first, and used the needle with his back to the others.
  Script and three script-doctor rounds: `scripts/ours/ep07_locked_door.txt`, `scripts/ours/ep07_locked_door_doctor.md`.
- **Voice:** the designed Irish voice; per-beat styles (a whisper for "She's gone", an excited shout, slow beats with .45 s gaps,
  .35 s of silence before each suspect's name, a 5 s countdown pause). `episodes/ep07/narration.json`, `assemble.py`.
- **Picture:** `src/episodes/ep07/film.js`: the bedroom (door with the key in the lock), the upstairs hall with a grandfather clock,
  episode 6's house, interview room and lineup; sepia `memory` grade for the burglary; the countdown 5..1 as Toy Block captions.
  New engine option: `gloves` (coloured hands, `src/engine/blocky.js`); the butler's white gloves are the only visible clue in the shout shot.
- **Sound:** `audio/mix_ep07.py`, real CC0 recordings (`audio/sfx/ep07/`, credits in `CREDITS.md`, fetched with `tools/fetch_sfx.py`
  through Openverse; candidates ranked with earshot), checked by a Gemini listen; fixes applied (a leaner door-bang under the shout,
  "She's gone" +3 dB, a smaller sub under the reveal).

### Episode 7 v3 (2026-12-08): Zelva pacing
The user rejected v2's pacing ("sticking to the previous video didn't bring results") and asked for a Zelva-style edit (`notes/ZELVA.md`).
- **Voice:** a new take with a recreated designed voice in the user's second Gemini account (`voice_pvcj4wcrygxm`, the same description; deeper and huskier,
  more Northern Irish), at 167 wpm. Per-line tempo, short pauses (.4 before names, .6 before "That shout was mine"), the countdown 3-2-1 in 2.4 s.
  Character lines were re-used from v2 (`takes3/` = new A, F, E plus v2's B, C, D).
- **Script:** "Too slow." became "Useless. Hers was still in the lock, inside." (the logic hole the evaluator found: why the spare key failed);
  "The police had three suspects." became "Three suspects."
- **Picture:**
  - the hold-burst-hold camera with tighter framing;
  - the hook shows her body (the needle mark) and the locked door in one frame;
  - the butler is visible in the doorway at both kicks (fair play);
  - "She's gone" plays over the shocked faces;
  - "locks her door" is filmed side-on;
  - the needle shot shows his glove and the syringe at the mark;
  - the hall light at the door is dimmer.
- **Sound:** a CC0 strings bed (`audio/sfx/ep07/music_strings.mp3`), louder countdown ticks and heartbeat, a heavier first kick, a less loud shout.
