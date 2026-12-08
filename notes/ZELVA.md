# Zelva Studio: what we take (2026-12-08)

The user (2026-12-08), after episode 7 v2: "forget about the last video and take only what could help us... check Zelva, and see
if we can copy their way... people need things in fast pace, but the right amount, just like viral video, not rushed, nor slow.
Speeding at some words, and slowing at others."

**Source.** YouTube's bot check refused downloads from this container, so Zelva's videos were not measured here.
The numbers below are from a published study of 13 Zelva Shorts (0.6-2.4M views each): the `zelva-animated` skill in
github.com/hieudvu/beomap-lab.
- Channel: @ZelvaStudio. Top Shorts: "Why Millions Cheer A Real Killer" (3.3M), "He Paid To Feed His Killers" (2.4M),
  "How He Became California's First Millionaire" (1.8M).

## Their grammar (from the study)
- **Look:** drawn 2D pictures (AI image and video models) with a 3D camera. It is their art: we keep our blocky 3D look.
- **Voice:**
  - About 160 words per minute; the first word at 0.0 s.
  - Short sentences; one-word sentences carry the emphasis ("Useless.").
  - Pauses of 0.3-1 s only before the twist word.
  - Slow at the hook and in the last 10 s, fastest in the middle.
- **Camera:**
  - "Hold, burst, hold": each shot is a pure hold, or "hold about 1 s, one fast push-in (about 0.6 s), hold".
  - About half the shots are pure holds; only 15-26% of frames have fast motion.
  - Never a constant slow drift.
- **Shots:**
  - A new picture every 2-3 s.
  - Sizes: medium 38%, wide 25% (place and scale only), close-up 23%, extreme close-up 7%.
  - About 77% at eye level.
  - Hard cuts on the first word of a caption phrase.
- **Sound:**
  - A music bed runs the whole time (about -16 LUFS).
  - It drops before the payoff but never goes silent.
  - Stings on the hinge moments.
- **Captions:** 1-3 words at a time, centred low (ours already chunk at most 3 words).

## What episode 7 v3 changed
| | Zelva | ep07 v2 | ep07 v3 |
|---|---|---|---|
| Speech rate | about 160 wpm | 142 wpm | 167 wpm |
| Silent gaps over .25 s | almost none | 37 s of 97 s | about 12 s of 86 s |
| Camera | hold / burst / hold | slow drift in every shot | alternating holds and hold-burst-hold |
| Framing | mostly medium and close-up | wide | about 12% tighter |
| Music | always on | none | CC0 strings bed, 15 dB under the voice |
| Countdown | none | 5 s | 3-2-1 in 2.4 s |

**How v3 was built:**
- **Voice:** one new take with per-line speed directions, plus a light per-line tempo (`tempo` in `narration.json`: 1.04-1.12 on setup and action lines).
  Names, whispers, the confession and the character lines stay at natural speed: sped-up character voices sounded artificial in a Gemini listen.
- **Camera:** a wrapper over `C()` in `src/episodes/ep07/film.js`:
  - shots alternate between a pure hold and hold → push-in .42 s → hold;
  - the move starts at 30% of the shot (.25-.9 s) and ends 15% closer to the subject;
  - wide shots (fov 48 or more) and the house exterior keep their drift;
  - a shot can force a style with `meta.cam`.
