# Viral mystery shorts: how they are made (researched 2026-12-08)

12 top TikTok mystery/riddle videos (found by rendering TikTok discover pages, ranked by each creator's own views),
analysed by Gemini from the video and sound. Videos kept out of the repo (scratchpad only).

| # | Creator | Views | Length | Hook (first words) | Answer in video? |
|---|---|---|---|---|---|
| r07 | @bugs_animations (2D cartoon, human voice) | 5.2M | 44 s | "You might be a psychopath if you can solve this riddle. Pay close attention." | no |
| r08 | @bugs_animations | 3.6M | 42 s | "If my best friend can solve this riddle, then he might be a psychopath!" | no |
| r03 | @sensei_ichi (2D, AI voice) | 3.4M | 38 s | "A man murders his wife with a knife in their car." | no (yesterday's answer at the end) |
| r01 | @marimi.ma (2D stills, deep AI voice) | 2.8M | 71 s | "According to the police, if you can solve this riddle, you may be a psychopath." | no |
| r02 | @marimi.ma | 1.4M | 97 s | "If you can solve this riddle, then you might be a psychopath, and the FBI needs your skills." | no |
| r04 | @sensei_ichi | 1.3M | 42 s | "Two soldiers, William and Ethan, are assigned to guard a bridge..." | no |
| r11 | @riddle.tang (2D, AI voice) | 1.3M | 64 s | "Who is the fake doctor? Is it number 1..." | yes, after a 10 s ticking countdown |
| r09 | @evolvedpsychology (AI images, deep AI voice) | 1.1M | 60 s | "Think like a psychopath for a second, and maybe you'll solve this..." | no (part 2) |
| r10 | @evolvedpsychology | 1.0M | 62 s | "Only sociopaths can answer this." | no (part 2) |
| r05 | @sensei_ichi | 937K | 71 s | "My older brother went completely crazy a few years ago on Halloween night." | no |
| r12 | @thelastquestion.io (one still, no voice) | 423K | 7 s | on-screen "WHO IS THE KILLER?" | no |
| r06 | @sensei_ichi | 240K | 62 s | "Ray Whitcombe is found dead in his office at his desk." | no |

## What they share
- **Length 38-71 s** (one at 97 s). Ours was 108 s.
- **Hook = identity bait or the crime itself in the first sentence.** "Psychopath" framing is in 6 of the 12 and in the
  top 5 by views. The other hooks state the murder in the first five words. No preamble, no title card.
- **The first frame already shows the crime or a face pointing at the viewer**, with the hook words as big captions.
- **The answer is withheld in 10 of 12**: viewers must comment (thousands of comments). The one that answers in the
  video runs a visible 10 s ticking countdown first ("write your answer before the timer ends", "don't read the comments").
  sensei_ichi answers *yesterday's* riddle at the end of today's video so people come back and follow.
- **Puzzles are easy (3-6/10)**: one clue, fair, stated clearly; the debate in the comments is the engine. The hardest
  (8/10, r09, r10) are the "sociopath" ones whose answer needs a lateral jump.
- **Every object mentioned gets its own sound** (shears, sizzling pan, plates, bottle clink, keys jangle, bottle crunch,
  phone dial, camera shutter, scanner beep), plus a whoosh or pop on each caption change and a sub-bass hit on the
  realisation line. SFX sit about 6-10 dB under the voice.
- **Voice**: deep, low male AI or human, 2.3-3.2 words/s. It drops low and quiet on "pay attention" and on read-out
  letters, slows down on the key clue and the final question, goes high and excited on the "psychopath" word, and one
  video leaves 18 s of silence while the clue text is on screen.
- **Captions**: 1-3 words at a time, bold, centred, key word in yellow or red (our Toy Block style already fits).
- All use a quiet dark synth bed; we keep **no music** (house rule) and use ambience beds and ticking instead.

## What we copy (episode 7 on)
1. First sentence: the identity bait **and** the crime, under 3 s, with the crime on screen in frame one.
2. 60-75 s total.
3. Ask for the comment with a visible ticking countdown (5-10 s), then reveal (keeps our "solved in the same video"
   decision and holds people to the end).
4. A sound for every object the narrator names; a whoosh on every scene change; a sub-bass hit on the aha line.
5. Delivery mapped per line (whisper, excitement, slow, silence), not one style for everything.
6. Harder but fair: the clue is said out loud early, hidden inside an innocent detail (Christie's technique).

## Tools checked (2026-12-08)
- `vercel-labs/agent-skills`: React, Vercel deploy, web design and docs-writing skills. Nothing for video or sound;
  not used.
- `Leonxlnx/earshot` + its `real-sound` skill (the "real-sfx" catalogue entry): installed into `.venv`
  (`.venv/bin/python -m earshot`). Used to rank, check realness of, and listen to our SFX and the finished mix.
  Its music rules are skipped (we have no music).
- Openverse (`api.openverse.org/v1/audio/`) and Freesound previews: CC0 sources for new SFX.
