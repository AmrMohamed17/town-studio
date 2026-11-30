# Sound analyst report - batch 2 (r01-r12), batch 1 (t1-t7) and episode 1

Method: ffmpeg loudnorm + numpy/librosa band shares, stereo, pauses, pitch, low-frequency transients; Demucs voice/bed separation on 20 s excerpts; Resemblyzer speaker embeddings; Gemini listening on 9 reels + ep1 (r05, r07, r08, r10, r11 failed with 429/503); audition of 10 Gemini TTS voices. Gemini's loudness and "heavy sidechain" claims were contradicted by measurement; trust the numbers. Correlations over 18 reels are indicative.

## Per-reel measurements
Columns: integrated loudness / true peak / loudness range; spread = 3 s RMS p95-p10; F0 = narrator pitch on the mix; band shares (dB of total); side = side/mid; lowhit = <150 Hz transients per minute; maxLow = biggest 0.5 s bass window over median; open = first 0.5 s vs median; tail = seconds after last word; V/B = voice-to-bed under speech (stems).
| reel | likes | I | TP | LRA | spread | wps | F0 | 60-250 | 1-4k | 8k+ | side | lowhit/min | maxLow | open | tail | V/B | SFX/min |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| r03 | 2.89M | -14.1 | -2.3 | 2.3 | 2.1 | 3.35 | 194 | -9.3 | -6.0 | -18.1 | mono | 38 (beat) | 7.6 | +2.1 | 1.9 | 16.8 | 9 |
| r12 | 1.18M | -14.2 | -0.6 | 2.0 | 1.6 | 4.59 | 208 | -8.2 | -6.6 | -20.0 | -23 | 9.4 | 12.3 | +1.9 | .07 | 26.8 | 13 |
| t7 | 1.12M | -14.2 | -1.0 | 2.7 | 2.6 | 4.00 | 189 | -9.1 | -6.9 | -18.6 | -21 | 5.8 | 6.2 | +2.6 | .03 | 14.8 | 16 |
| r01 | 821K | -14.1 | -0.7 | 1.9 | 2.0 | 4.39 | 209 | -8.2 | -6.4 | -21.7 | -17 | 4.8 | 13.9 | +2.5 | .12 | 10.1 | 18 |
| r04 | 767K | -14.2 | -0.5 | 3.0 | 2.5 | 4.42 | 195 | -7.8 | -6.1 | -20.0 | -17 | 3.6 | 4.6 | +3.6 | .31 | 8.6 | 23 |
| r06 | 708K | -14.2 | -2.6 | 2.1 | 2.4 | 2.95 | 192 | -6.8 | -7.9 | -18.7 | mono | 29 | 10.2 | -1.3 | 1.2 | - | 3 |
| r11 | 660K | -14.2 | -0.2 | 1.8 | 2.2 | 3.75 | 145 | -7.8 | -8.6 | -24.3 | -8 | 13 | 17.3 | +2.6 | .11 | 6.8 | - |
| r10 | 643K | -14.1 | -0.4 | 3.5 | 2.8 | 4.84 | 178 | -7.5 | -6.6 | -20.5 | -21 | 2.4 | 4.5 | +2.4 | .08 | 12.3 | - |
| t6 | 634K | -14.2 | -0.5 | 3.4 | 3.3 | 4.36 | 187 | -6.7 | -7.0 | -20.0 | -18 | 3.4 | 5.2 | +2.0 | .14 | - | - |
| r09 | 538K | -14.3 | +0.1 | 2.9 | 2.9 | 4.16 | 179 | -8.0 | -6.5 | -19.6 | -18 | 12 | 6.7 | +3.0 | .18 | - | 8 |
| t4 | 428K | -14.2 | -3.2 | 1.4 | 1.7 | 3.93 | 192 | -7.0 | -8.2 | -14.4 | -20 | 13 | 19.2 | -0.1 | .28 | - | - |
| r07 | 281K | -14.2 | -0.6 | 2.5 | 2.7 | 4.55 | 171 | -5.7 | -8.4 | -19.5 | -9 | 0.7 | 7.4 | +2.9 | .19 | - | - |
| r02 | 211K | -14.2 | -1.3 | 4.2 | 4.0 | 3.58 | 176 | -6.8 | -7.8 | -23.0 | mono | 12 | 16.1 | +2.8 | 1.8 | 23.1 | 16 |
| r08 | 198K | -14.2 | -0.6 | 2.2 | 2.1 | 4.11 | 191 | -6.8 | -9.8 | -17.5 | -12 | 37 | 7.0 | +3.1 | .38 | - | - |
| t2 | 193K | -14.0 | +0.4 | 6.0 | 6.2 | 3.29 | 160 | -5.6 | -9.0 | -18.6 | -21 | 54 | 24.1 | +4.3 | .16 | - | - |
| r05 | 163K | -14.2 | -1.1 | 3.5 | 3.4 | 3.16 | 160 | -6.4 | -7.3 | -20.7 | -18 | 17 | 17.1 | +1.5 | 2.7 | - | - |
| t5 | 121K | -14.3 | 0.0 | 4.4 | 4.3 | 3.54 | 200 | -7.4 | -7.5 | -19.3 | -16 | 53 | 8.3 | +4.3 | 1.1 | - | - |
| t1 | 114K | -14.2 | -0.4 | 8.0 | 8.1 | 3.79 | 170 | -6.6 | -7.8 | -18.7 | -22 | 48 | 21.9 | +5.6 | 1.4 | - | - |
| ep1 | - | -14.3 | -1.4 | 3.0 | 4.0 | 3.43 | 113 | -4.6 | -9.5 | -10.3 | -9 | 22.6 | 17.2 | -0.6 | 1.63 | 10.1 | 10 |

## Voice
- One shared stock young-male TTS voice across 7 channels (embedding cosine >= 0.92 to the centroid, 0.98-0.99 cross-channel). Gemini calls it "ElevenLabs Adam/Josh" (unverified). General American, 18-25, energy 7-9/10, fast. Our Puck: 0.63-0.80 similarity.
- Character lines (r04, r02, r06): the same voice treated (-2 semitones + phone EQ) or one extra voice.
- Reference pitch: median 175 Hz (138-213), voiced share 0.62, flat across the reel (r01 217/207/207/202 by quarter).
- Ep1 per act (clean vo.wav): F0 A 139, B 139, C 119, D 106, E 115 Hz; creak (<90 Hz frames) 1/0/10/16/23%; voiced share .52/.42/.39/.33/.14. Acts C-E whispered and creaky.
- Voice band shares (dB): references 60-250 -8.8, 250-1k -2.2, 1-4k -6.2, 4-8k -16.3, 8-11.5k -22.7; ep1 -5.3 / -4.7 / -9.0 / -10.1 / -8.0. The 8k+ excess grows act by act (whispered "close to the mic" styles) and our mix adds an air shelf plus a +6 dB shelf on beats 53-54.

## Mix behaviour
- Ducking (bed in pauses minus under speech): references 0-2 dB (r12 5.7); ep1 music 0.9, SFX 8.7.
- Bed in pauses -9.4 dB median vs speech (ep1 -10.2, fine). True silences: none in 16 of 18 references; ep1 one (0.67 s).
- Speech starts at 0.00 s in all 18 (ep1 0.30). First 0.5 s +1.5 to +5.6 dB over median (16 of 18). Audio ends within 0.4 s of the last word (12 of 18).
- Reference beds: tonal with a steady pulse (percussive-to-harmonic -9 to -18 dB). Ep1 bed: noisy and spiky (-5.1 dB), very wide music (side/mid -0.8 dB).
- Music heard: staccato strings + trap hats (r01), ambient drone + risers (r02), trap ~140 BPM (r03), dark ambient + ticking pulse (r04), pizzicato lofi (r06), pizzicato -> piano/violin at the act turn (r09), dark synth-string pulse (r12), pizzicato mystery (t7). Full music stops of 0.5-2.0 s on the punchline/twist (r01 26.2 s, r03 29/85 s, r04 45.3 s, r12 118 s, t7 96.0 s). No famous songs.
- Gemini on ep1 (strict): naturalness 5, clarity 6, music 6 (static), SFX 4 (cluttered, random, stingers collide with the voice at 0:25-0:29), overall 5.

## Correlations with likes
| metric | Spearman | top 6 | bottom 6 | ep1 |
|---|---|---|---|---|
| 60-250 Hz share | -0.79 (p<0.01) | -8.2 dB | -6.7 dB | -4.6 dB |
| LRA | -0.61 (p=0.01) | 2.2 LU | 4.3 LU | 3.0 LU |
| narrator F0 | +0.52 (p=0.03) | 195 Hz | 173 Hz | 113 Hz |
| word-to-word level spread | -0.48 | 5.05 dB | 5.6 dB | 4.5 dB |
| low hits per minute | -0.44 | 7.6 | 42.5 | 22.6 |
| biggest boom | -0.40 | 8.9 dB | 16.6 dB | 17.2 dB |
| words per second | +0.33 | 4.20 | 3.56 | 3.43 |
Not predictive: loudness (all ~-14.2, platform-normalised), stereo width (r03 #1 is mono), pause rate, duration.

## Rules (ranked)
1. Voice band shares: 60-250 -9+-1.5, 250-1k -2+-1, 1-4k -6+-1, 4-8k -16+-2, 8k+ <= -20 dB.
2. Energy flat to the end: F0 165-200 Hz every act (each within +-10% of act A), voiced share >= 0.5, no whispered/creaky acts (<= 5% frames < 90 Hz).
3. 4.0-4.5 words per second.
4. Lean mix low end: 60-250 Hz <= -8 dB, < 60 Hz <= -25 dB of total.
5. Flat loudness: LRA <= 2.5 LU, spread <= 2.5 dB.
6. Voice 14+-3 dB over the bed under speech; bed in pauses 8-12 dB under speech.
7. Duck music only 1-3 dB (50 ms attack, 300 ms release); never pump.
8. 12-20 literal foley effects per minute, each within +-80 ms of the noun/verb said; abstract whooshes on <= 1 in 4 cuts.
9. <= 8 low hits per minute, biggest <= +9 dB over median low level; only on the hook, act turn and twist.
10. Music with a steady tonal pulse at 95-130 BPM (pizzicato/staccato strings, dark synth pulse, light beat); no noise beds; one style switch at the act turn.
11. One or two hard music stops of 0.5-1.0 s on the punchline/twist word; no other silences.
12. Open hot: first word at 0.00-0.05 s; whoosh + soft hit on frame 0; first 0.5 s +2 to +4 dB over median.
13. End within 0.3 s of the last word, no riser tail (seamless loop).
14. Dry, near-mono mix: dry mono voice, side/mid <= -15 dB, L/R correlation >= 0.95.
15. Quoted characters: same voice -2 semitones + phone band, <= 2-3 lines per reel.
16. -14 LUFS integrated, -1.5 dBTP.

## Episode 1 fixes (code)
1. mix.py voice chain: replace `vo=hp(vo,80); vo=vo+hp(vo,7500)*0.33` with: hp 90 Hz; -4 dB below 250 Hz; +3 dB presence 1.8-4.5 kHz; de-esser above 5.5 kHz; static -4 dB high shelf. Delete the +6 dB >4 kHz shelf in level_vo.py.
2. TTS styles: remove "quiet", "close to the mic", "cold", "calm", "whisper"; base every act on "teenage boy telling a crazy story to his friends, fast, punchy, excited, dramatic emphasis on key words, keeps the energy up to the last word" plus one escalation word per act (A amazed, B uneasy but fast, C tense, urgent, D shocked, E intense, direct to the listener). Record whispered lines normally and treat them in the mix.
3. Voice: audition Achird (closest: similarity .715, F0 178 Hz, 8k+ -20 dB) against Puck with the energetic prompt; the prompt alone lifts Puck from 127 to 166 Hz.
4. Speed: build_vo2.py global tempo 1.12; default GAP 0.15; 0.6-1.0 s pauses only at the knock beat, the twist and the final question.
5. Low end: hp 90 Hz + -4 dB shelf below 250 Hz on music; hp 45 Hz on boom(), half gain.
6. Ducking: music factor .2 -> .13; duck = 1 - .3*clip((follow(vo,.05,.3)-.01)/.03, 0, 1).
7. Booms only at the hook, the act B turn, the under-bed reveal and the twist (twist gain 1.1 -> 0.6); delete the rest and the "stretch" cues; add literal foley on spoken nouns/verbs; delete the every-third-beat cut whooshes.
8. Bed: halve or drop wind, room tone and murmur noise; switch to a pulsed tonal CC0 track at 95-130 BPM (FreePD / OpenGameArt CC0; not Pixabay), switching style at the mystery act.
9. Narrow the mix: music side * .35, SFX side * .5, mono voice reverb.
10. Twist: music to 0 for 0.7 s, 0.4 s ramp back; at most one other stop.
11. Start: src0 = first - .01 in build_vo2.py; no 30 ms fade-in; whoosh + soft boom at t=0.
12. End at the last word + 0.25 s; drop the end riser and stinger.
13. Voice compressor ratio 4, threshold .05.

Analysis scripts copied to tools/eval/sound_*.py (band shares: sound_bright2.py <wav>).
