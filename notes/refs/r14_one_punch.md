# Reference r14: "The Boy Who Mastered One Punch" (the user's style target for episode 5 v2, 2026-12-06)

Source: Instagram reel Dgk3LcIop_I (69k likes), 166.9 s, 1080x1920, 60 fps. Video kept out of the repo (scratchpad only).
The user: "copy its animation, also its sound pacing and emotion" (our ep05 preview: "the voice is rushed, the animation is not good enough").

## Measured (Whisper small.en, tools/eval/cuts.py, rea-video decompose)
| | r14 | ep05 preview v1 |
|---|---|---|
| words/s (whole) | 3.92 | 3.32 |
| syllables/s inside phrases | 7.95 | 6.52 (Puck, tempo 1.14) |
| words per phrase (gap > .15 s) | 7.0 | 4.8 |
| median pause | .22 s | .38 s |
| pauses > .4 s | 1 in 167 s | 27 in 87 s |
| pause share of time | 12.6% | 28% |
| shots / mean length | 152 / 1.10 s (54 cuts a minute) | 55 / 1.58 s |
| camera | moving in 100% of shots (smooth push/pull/track) | mostly locked or slow |
| shot size | medium 81%, medium close-up 19%; characters fill the frame | wide, small characters |
| light / grade | direct warm sun, hard shadows, background blurred, warm lifted blacks | soft, flat |
| captions | ONE word at a time, white, black outline, centre | 2-3 words, yellow highlight |
| sound | TTS voice-over + SFX on hits (rea-video: no music stem; Gemini hears a low score) | voice + SFX |

Conclusion on "rushed": r14 is not slower. It speaks in long smooth phrases with tiny pauses and one stressed word per
sentence. Ours was sped up 14% after recording (compressed syllables) and broken into short phrases with long gaps:
stop-start reads as rushed and flat.

## Decisions (the user, 2026-12-06)
- Script: the recorded episode 5 script with the 4-line fix (`scripts/ours/ep05_doctor.md`, "Cheap alternative").
- Sound: ambience only (wind, crowd, ticking, heavier foley), still no music.
- Voice: audition Puck / Charon / Orus at natural speed (no post speed-up); the user picks.
- Captions: one word at a time like r14.

Gemini's full notes: `notes/refs/gemini/r14_animation.md` (style) and `r14_vs_ep05_preview.md` (our preview against r14).
