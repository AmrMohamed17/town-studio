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
