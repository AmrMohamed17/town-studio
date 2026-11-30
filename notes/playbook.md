# Playbook: "In this town..." reels

These rules are drawn from 18 viral references and episode 1:
- batch 1: t1, t2 and t4-t7;
- batch 2: r01-r12, 163K-2.9M likes.

The full evidence is in `notes/refs/batch02/reports/` (`script.md`, `pacing.md`, `animation.md`, `sound.md`). "rho" is the Spearman correlation with likes. A rule without one is a norm that almost every reference follows.

When the reports disagreed, I picked one value:
- **Length:** the pacing report wants 95-150 s; the script template is 90-95 s. Target **100-115 s, 420-480 words**.
- **Twist:** the script report says 72-80%; pacing says 60-78%. Target **68-78%**.

## 1. Script (lint before TTS)
| Rule | Target | Evidence |
|---|---|---|
| Hook | "In this town, ..." in 8-14 words, finished by 3.5 s; sentence 2 starts "You see, ..." | 18/18 references |
| Stakes line (never/only/every + cost) | by 8 s | stakes line at 6.9 s median; bottom reels 11.7 s; ep1 14.2 s |
| Examples | 3 in the first 20 s: one funny, one costly, one that quietly teaches the loophole; each ≤10 s | |
| The narrator's problem ("But me...") | ≤15 s (≤15% of runtime) | top reels 9-14%; ep1 25% |
| Named loved one at stake | by 35% of runtime | 17/18 references; ep1 had none |
| Plant | one harmless habit or object, shown twice, paid off 35-50 s later | handstands 37→87 s; chalk 16→39 s |
| Inciting event | "Until one night..." at 30-40%, which starts a clock | |
| Escalation | ≥30% of runtime; a new clue every ≤7 s; one spoken countdown; one failed attempt | ep1 23% |
| Re-hook question | one narrator question at 55-65% | |
| Twist | at 68-78%; "That's when I realized..."; key sentence ≤8 words that **reuses the rule's own wording** | top reels all do this |
| Re-explain | exactly 3 earlier details, one short sentence each | |
| Climax | **the protagonist acts**, using the twist | bottom reels: the narrator only watches |
| Ending | resolves (world changed, callback to line 1, or moral); last line ≤10 words; **never a threat to the viewer** | 5 of the bottom 7 end on a threat or cliffhanger |
| Refrain | one line repeated word for word 2-3 times, the last in the final 10 s | |
| Number words | ≥14 | rho +0.44 |
| "you" | ≤1.5 per 100 words, only for the rule | rho -0.39 |
| Readability | median sentence 5-8 words; longest ≤18; FK grade ≤3.5; ≤7% of words with 3+ syllables | |
| Jokes | funny lines in the first 30 s, even in dark stories | |
| Payoffs | every element from the first 25 s pays off | |
| Calls to action | in the post caption only (the rule + one emoji) | |

**Template:** the 12-beat template is in `script.md`; scale its seconds by 1.15 for 100-115 s.

**Premises:** 12 original premises are listed there. The top three:
1. Joke quakes.
2. One undo.
3. Rain houses.

Each beat in `narration2.json` gets a `role` field: hook, mechanic, example, difference, plant, inciting, escalation, question, twist, explain, climax or ending. Plants and clues also get a `payoff_of` field.

## 2. Narration and pacing
| Rule | Target | Evidence |
|---|---|---|
| Speech rate | 4.0-4.5 words/s, 5.2-6.2 syll/s overall, 6.4-7.2 syll/s inside sentences | rho +0.33 to +0.39 |
| Keep pace to the end | last quarter ≥0.9× the first quarter's syll/s; slow only the reveal line (to ~0.85×) | ep1 0.75 |
| Sentence gap | median **0.16-0.26 s**; ≤5% over 0.6 s | **rho -0.61**, the strongest predictor; ep1 0.40 |
| Comma gap | 0.12-0.18 s | rho -0.56 |
| Act-change gap | 0.15-0.35 s (the picture and music mark the act, not silence) | |
| Long pauses | at most two of 0.7-1.3 s, both in the last 25%, right before the reveal or payoff line, filled with SFX or music | |
| Start and end | first word at 0.00-0.05 s; end ≤0.3 s after the last word | 18/18 start at 0 |
| Energy | flat to the end: F0 165-200 Hz in every act (each within ±10% of act A), no whisper or creak (≤5% of frames under 90 Hz) | F0 rho +0.52; ep1 acts C-E whispered, 106-119 Hz |

**Build settings in `build_vo2.py`:**
- `GAP` default .13; act changes .24; deliberate holds only (episode 1's were {32:.85, 44:.75, 53:.65}).
- `CAP` .14; silence threshold -32 dB.
- No `SLOW` dict; `lead` 0; end at the last word + .25 s.
- TEMPO 1.10 (at most 1.12).
- Measured gap ≈ (GAP + .06) / TEMPO.

**Style prompts:**
- Every act starts from: "teenage boy telling a crazy story to his friends, fast, punchy, excited, dramatic emphasis on key words, about 190 words per minute, no breaths between sentences, keeps the energy up to the last word". Then add one escalation word per act.
- Never use the words quiet, calm, cold, whisper or "close to the mic".

**Voice:** audition Achird against Puck. Achird is closest to the shared reference voice (similarity .715, F0 178 Hz).

**Take gate:** re-take if the median syll/s inside sentences is under 6.2, or if Whisper drops any words.

## 3. Picture
| Rule | Target | Evidence |
|---|---|---|
| Framing | subject ≥45% of frame height in ≥65% of shots (median 55%); wide or aerial shots ≤15%, each ≤2 s | ep1 median 32% |
| Rule on the body | a badge, counter, glow or attachment on the protagonist, visible in the first 2 s and in ≥50% of his shots | r01 chest counter, r06 medallion, r12 crown |
| Body motion | in ≥60% of shots, one pose change per shot; comic beats get 2-3 pose snaps per second | in-frame motion: refs .40, ep1 .18 |
| Faces | the protagonist's expression changes on every cut; ≥5 expressions; one oversized emotion per act; the face changes on the twist word | |
| Camera | push-in at 5-10%/s by default; walks tracked; ≤20% of shots static; 20-35% from a low angle (camera at 0.3-0.7 m) | |
| Opening 5 s | a town-wide crowd living the rule; the hero in a medium shot or closer by 2 s; a close insert of the rule by 3.5 s | |
| Crowds | 2 shots of ≥30 characters: one in the first 5 s, one at the climax or ending | ep1 max 8 |
| Text | ≥4 readable texts (sign, storefront, a full-screen note, phone or letter at the midpoint or twist); text ≥6% of frame height | |
| Overlays | ≥3 speech bubbles for quoted lines; a pop-up when the rule's number changes; optional title card at 0-2 s | 8/12 references |
| Costume | one signature item on the protagonist; one bold prop per side character; no two characters share a top colour | |
| Light | a different grade per act; the twist is a visible lighting change; saturation .2-.3 for grief; dark scenes keep 2-3 bright accents | |
| Particles | weather or particles in every outdoor scene; glowing lights, windows or screens | |
| Shots | mean 1.1-1.5 s, median 1.0-1.4 s, 25-45% under 1 s, flat across the video | |
| Holds | 1-2 holds of 3-5 s with a slow push-in (one on the plant, one on the reveal) | ep1 max 2.7 s |
| Climax cutting | 0.7-0.9 s shots | |
| Cut placement | 45-70% of cuts in sentence gaps, 0.03-0.12 s before the next word; lines over 2.2 s get a cut before the key noun | |
| Transitions | hard cuts; a white flash of 2-4 frames only on the reveal word | |
| Captions | one word, original case, about 92 px (block 3.3-3.8% of frame height), centred at 68-72% down; colour 1 word in 6-8 (red or yellow) | |
| Ending shot | a montage of the changed town, a locked close-up on the final expression, or a frame-in-frame | |

## 4. Sound
| Rule | Target | Evidence |
|---|---|---|
| Voice band shares | 60-250 Hz -9±1.5, 250 Hz-1 kHz -2±1, 1-4 kHz -6±1, 4-8 kHz -16±2, 8 kHz+ ≤-20 dB (`tools/eval/sound_bright2.py`) | ep1 8 kHz+ at -8 dB, far too bright |
| Mix low end | 60-250 Hz ≤-8 dB, under 60 Hz ≤-25 dB of total | **rho -0.79**, the strongest sound predictor |
| Loudness range | LRA ≤2.5 LU; 3 s RMS spread ≤2.5 dB | rho -0.61 |
| Voice over bed | 14±3 dB under speech; bed in pauses 8-12 dB under speech | |
| Ducking | music only 1-3 dB (50 ms attack, 300 ms release), never pumping | ep1 SFX ducked 8.7 dB |
| Foley | 12-20 literal effects per minute, each within ±80 ms of the noun or verb spoken; whooshes on ≤1 in 4 cuts | |
| Booms | ≤8 low hits per minute, the biggest ≤+9 dB over the median low level; only at the hook, the act turn and the twist | rho -0.44 / -0.40 |
| Music | a tonal pulse at 95-130 BPM (pizzicato or staccato strings, dark synth pulse, light beat); no noise beds; one style switch at the act turn | |
| Music stops | 1-2 hard stops of 0.5-1.0 s on the twist or punchline word; otherwise the mix never drops out (≤0.3% of frames under -50 dBFS) | |
| Opening | whoosh plus a soft hit on frame 0; the first 0.5 s is 2-4 dB over the median | 16/18 |
| Ending | the audio ends ≤0.3 s after the last word, with no riser tail | |
| Stereo | near mono: side/mid ≤-15 dB | |
| Character lines | the narrator's voice -2 semitones plus a phone band; ≤3 lines per reel | |
| Master | -14 LUFS, -1.5 dBTP | |

**Code fixes:** the exact `mix.py` and `level_vo.py` changes (voice EQ chain, ducking formula, booms, bed, stereo) are in `sound.md`, section "Episode 1 fixes".

## 5. Engine work before episode 2 (ranked)
1. Framing presets in `film.js` (CU, MCU, MS, full, OTS, two-shot, low hero, POV hands) and a subject-height check in `tools/sheet.cjs` that flags anything under 35%.
2. A rule-on-the-body system: a chest badge (canvas text with a live value), emissive outline and attachment slots.
3. A pose library with 3-frame snaps and 10% overshoot, expression keys timed to word indices, and new faces (tears, grin, laugh, determined, sweat drop).
   - Optional: retarget Quaternius Universal Animation Library clips (CC0).
4. `src/Overlays.tsx`: speech bubbles, pop-ups, icons and a title card, driven by per-beat `overlays` in the timeline.
5. Inserts and signs: a storefront builder, posters and a full-screen paper or phone insert.
6. Instanced crowds of 50-200 low-detail extras (under ~3,000 instances).
7. Per-act grading, a white flash on reveal words, a particle system and string lights.
8. Captions: original case, 92 px, keyword colour.
9. Audio: the mix fixes above, plus a pulsed tonal CC0 music track (FreePD or OpenGameArt; not Pixabay).

The CC0 Kenney City, Commercial, Furniture and Car kits can supply props and storefronts. Keep our own characters: the faces are our strength.
