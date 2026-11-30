# Script analyst report (hook, story, twist) - 18 references + episode 1

Measured on batch 2 (r01-r12) and batch 1 (t1, t2, t4-t7). Likes correlations are Spearman over n=18, checked against same-channel pairs.

## Correlations with likes
| Positive | Negative / none |
|---|---|
| Number words +0.44 | Gaps > 0.5 s -0.48 |
| Sentences >= 15 words +0.35 | "you" per 100 words -0.39 |
| Words per second +0.33 | Runtime -0.08 (length does not matter) |
| Questions +0.27 | |

## Key per-reel numbers
| id | likes | dur s | words/s | median words/sentence | number words | gaps >0.5 s | inciting % | twist % | ending |
|---|---|---|---|---|---|---|---|---|---|
| r03 | 2,888K | 89 | 3.35* | 4 | 18 | 10* | 49 | 59 | comic payoff + refrain callback |
| r12 | 1,181K | 140 | 4.59 | 8 | 18 | 1 | 37 | 79-83 | moral reframe of the rule word |
| t7 | 1,115K | 124 | 4.00 | 10 | 9 | 0 | 50 | 88-94 | dark punchline |
| r01 | 821K | 112 | 4.39 | 7 | 20 | 0 | 39 | 75 | world changed ("whole town walks upside down") |
| r04 | 767K | 66 | 4.42 | 12 | 6 | 1 | 32 | 64 | refrain callback |
| r06 | 708K | 127 | 2.95 | 5 | 14 | 26 | 37 | 74 | warm fourth wall |
| r11 | 660K | 55 | 3.75 | 6 | 10 | 0 | 38 | 87-99 | "It was him." |
| r10 | 643K | 148 | 4.84 | 5 | 25 | 2 | 14/37 | 69 | uplifting |
| t6 | 634K | 140 | 4.36 | 5 | 10 | 1 | 20 | 80-85 | last clue solved |
| r09 | 538K | 174 | 4.16 | 5 | 20 | 9 | 27 | 47 | moral |
| t4 | 428K | 127 | 3.93 | 11 | 7 | 0 | 24 | 92 | cliffhanger |
| r07 | 281K | 163 | 4.55 | 6 | 16 | 0 | 49 | 67/90 | villain wins |
| r02 | 211K | 153 | 3.58 | 14 | 5 | 6 | 48 | 60-84 | question + part-2 setup |
| r08 | 198K | 82 | 4.11 | 7 | 2 | 17 | 24 | 74-88 | unresolved |
| t2 | 193K | 78 | 3.29 | 6 | 15 | 14 | 65 | 79 | viewer threat |
| r05 | 163K | 149 | 3.16 | 4 | 9 | 18 | 33 | 81 | gag tags |
| t5 | 121K | 123 | 3.54 | 5 | 9 | 21 | 45 | 84 | tragedy |
| t1 | 114K | 87 | 3.79 | 7 | 7 | 11 | 48 | 80 | viewer threat |
| ep1 | - | 91 | 3.41 | 4.5 | 8 | 21 | 57 | 68-74 | viewer threat pun |
\* r03 has an untranscribed chant that fills its gaps.

## What the most-liked scripts share (top 6 >= 700K vs bottom 7 < 300K)
1. The ending resolves (catharsis, punchline or moral). 5 of the bottom 7 end on a threat, cliffhanger or loss.
2. The protagonist ACTS in the climax, using the rule (handstands r01, chalk circle r04, 400 burgers r03, heart r12). Bottom reels: the narrator watches or talks to camera.
3. The twist reuses the rule's own wording ("only counts steps your feet take", "not in and not out", "Mine", "two minutes").
4. A planted harmless habit or object pays off 35-50 s later (handstands 37.5 -> 86.6, chalk 15.8 -> 39.4, cough 35.9 -> 116.9).
5. A named loved one is at stake or holds the secret (17 of 18 references; ep1 has none).
6. Many specific numbers (top reels 14-20 number words).
7. Few dead pauses (r01, t7: 0; r04, r12: 1; ep1: 21). r06 is a deliberate slow exception.
8. "You" is for the rule, not for addressing the viewer; at most one warm viewer line at the end.
9. Same channel: the shorter loophole-hero story beats the longer one (r04 767K vs r09 538K; r01 821K vs r10 643K).
10. Comedy can win biggest (r03, 2.9M) but only with an arc and a payoff; one stretched joke (r05) got 163K.

Basics almost all share: "In this town/world..." rule in 6-18 words done by ~3.5 s; sentence 2 often "You see, ..."; 2-4 examples in the first 20 s (one funny, one costly); difference within 25% of runtime; inciting event at 24-49% ("Until one night"); twist at 64-88% ("That's when I realized"); FK grade 1.3-3.6; calls to action only in the caption.

## Story template (90-95 s, ~350-380 words at 3.9-4.2 words/s)
| # | Beat | Seconds | Words | Must contain |
|---|---|---|---|---|
| 1 | Hook rule | 0-3.5 | 10-14 | "In this town, ..." + visible mechanic + stakes word (never/only/every) |
| 2 | Mechanic | 3.5-8 | 14-18 | "You see, ..." + cost with a number |
| 3 | Three examples | 8-20 | 40-50 | funny, costly, one that quietly teaches the loophole |
| 4 | Difference | 20-27 | 25-30 | "But me..." + a specific number |
| 5 | Life with it + plants | 27-37 | 35-40 | nickname/social cost, a named loved one, the harmless habit or object |
| 6 | Inciting event | 37-43 | 20-25 | "Until one night..."; loved one in danger; a clock starts |
| 7 | Escalation | 43-60 | 65-75 | countdown or numbered days, 2 clues, 1 failed attempt |
| 8 | Question / low point | 60-66 | 20-25 | one narrator question at 55-65% |
| 9 | Twist | 66-73 | 10-20 | "That's when I realized..." + key sentence <= 8 words reusing the rule's wording; the only long pause (0.4-0.6 s) just before it |
| 10 | Re-explain | 73-79 | 20-25 | 3 earlier details recast, one short sentence each |
| 11 | Climax action | 79-88 | 30-35 | protagonist acts using the twist; one sensory detail; refrain again |
| 12 | Ending | 88-94 | 15-20 | world changed or callback to line 1; last line <= 10 words |
Dark variant: compress 9-12 into ~15 s, twist at 82-88%.

## Rules (ranked)
1. Protagonist acts in the climax; the rule's own wording solves or flips the problem.
2. End on resolution, never on a threat to the viewer.
3. Plant one harmless habit/object 35-50 s before its payoff, shown twice.
4. A named loved one at stake by 35% of runtime.
5. Inciting event at 30-45% with "Until one night/afternoon".
6. Twist at 72-80% (82-88% dark); key sentence <= 8 words; "That's when I...".
7. Re-explain exactly 3 earlier details after the twist, one short sentence each.
8. One refrain repeated word for word 2-3 times, last in the final 10 s.
9. 3 examples in the first 20 s: funny, costly, loophole-teaching.
10. >= 14 number words; a spoken countdown in the escalation.
11. 3.9-4.4 words/s; at most 6 gaps over 0.5 s; one deliberate pause before the twist.
12. "you" <= 1.5 per 100 words, only for the rule; at most one viewer line at the end.
13. Hook 8-14 words, rule done by 3.5 s; sentence 2 starts "You see,".
14. First "wait, what?" consequence within 8 s.
15. Median sentence 5-8 words; <= 10% of sentences 15+ words.
16. FK grade <= 3.5; <= 7% words of 3+ syllables.
17. Funny lines in the first 30 s, even in dark stories.
18. One narrator mystery question at 55-65% to re-hook.
19. Pay off every element introduced in the first 25 s.
20. Calls to action in the caption, not the narration; caption = the rule + one emoji.

## Critique of episode 1
Works: clean 10-word hook done by 2.9 s; good early joke; dog running gag; quotable "the lie that learned to walk"; very plain sentences; genre signpost.
Loses: passive protagonist, nothing at stake, no climax; inciting event at 57%; twist telegraphed (from ~58 s) then restated four times; twist does not use the rule's wording (new mechanic); Mr. Grey's and the mayor's long shadows never pay off; "That's when I remembered" has no planted memory loss; ending punishes believing although the rule punishes lying, and viewer-threat endings are the lowest-liked pattern; no named loved one; no countdown/escalation; 3.41 words/s with 21 long gaps; 2.6 "you" per 100 words.
Fixed version sketch: knocking slows each night (clock) at 35 s; inciting at ~38 s "Until mom's shadow touched the house next door" (she keeps lying "my son is fine"); twist at ~72% "I don't have a shadow because I am one"; climax: the narrator says the one true sentence a shadow can say, "I'm not your son"; mom's shadow shrinks, the real boy rises; ending "In this town, your shadow grows every time you lie. Mine finally lay down."

## Process changes proposed
- narration2.json: add `role` per beat (hook, mechanic, example, difference, plant, inciting, escalation, question, twist, explain, climax, ending) and `payoff_of`.
- Script lint before TTS: 330-400 words; inciting <= 45%; twist 70-82% (at 4.0 w/s); >= 14 number words; refrain >= 2x; "you" <= 1.5/100; last sentence <= 10 words; longest sentence <= 18; FK <= 3.5.
- build_vo2.py: cap pauses between sentences ~0.3 s, one 0.5 s pause before the twist; target 3.9-4.2 words/s.

## 12 original premises (ranked)
1. Joke quakes: unlaughed jokes shake the ground; the least funny dad's worst joke cracks the ice to save his daughter.
2. One undo: dad "wasted" his one life-undo - it was the day I drowned at 3.
3. Rain houses: rain falls on houses where someone is sad; it's my always-smiling mom.
4. Borrowed wish: at 10 your wish comes true for whoever loves you most; it flies to the grumpy bus driver, my banished grandfather.
5. Fear hair: fear turns hair white; holding hands takes fear into you; I take the whole class's fear in the school fire.
6. Turtle weather: weather follows the oldest one in town - it was always my 150-year-old tortoise.
7. One-sentence pets: every pet gets one sentence; the narrator is the cat and this video is her sentence.
8. Hug swap: a 10-second hug swaps bodies; I hug the robber and walk him to the police.
9. Feeling age: your forehead shows how old you feel; mine reads 64 at 11.
10. Sneeze jumps: every sneeze teleports you 3 steps; the pepper shaker saves my friend.
11. Morning billboard: I sleepwalk and write the town's daily rules to keep it from the thing in the lake.
12. Forever food: I picked birthday cake, so I memorise every birthday - and save the founder's festival.
