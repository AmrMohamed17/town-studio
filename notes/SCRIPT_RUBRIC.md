# Script rubric (checked before any voice or picture work)

Score each category 0-100. 100 means as good as the best reference scripts (r01, r04, r12, r03). The overall score is the weighted average.

| # | Category | Weight | What to judge |
|---|---|---|---|
| 1 | Hook & rule | 12 | Line 1 states a strange, visual, instantly clear rule in 8-14 words. The mechanic and stakes land by 8 s. Would a scroller stop? |
| 2 | Examples & world | 10 | 3 examples in the first 20 s (one funny, one costly, one that quietly teaches the loophole), each specific and visual. The world feels lived in. |
| 3 | Protagonist, problem & stakes | 12 | "But me..." by 15 s with a number. A named loved one at stake by 35%. A plant (habit or object) shown early and paid off 35-50 s later. We care about the hero. |
| 4 | Escalation & retention | 12 | "Until one..." inciting event at 30-40% that starts a clock. A countdown, one failed attempt, a new turn or clue every ≤7 s, and a narrator question at 55-65%. No dead lines. |
| 5 | Twist | 16 | At 68-78%. Surprising but fair (the clues were there). The key sentence is ≤8 words and reuses the rule's own wording. It recasts exactly 3 earlier details. |
| 6 | Climax & payoff | 14 | The protagonist acts, using the twist and the plant. Every element from the first 25 s pays off. There is a sensory detail and an emotional peak. |
| 7 | Ending | 8 | Resolves (world changed, callback to line 1, or moral); never a threat to the viewer. The last line is ≤10 words and quotable, and the refrain comes back. |
| 8 | Language & rhythm | 10 | Reads aloud fast and clean: sentences of 5-8 words, FK grade ≤3.5, concrete nouns, ≥14 number words, funny lines in the first 30 s, "you" ≤1.5 per 100 words. |
| 9 | Logic & originality | 6 | No plot holes or "why didn't they just...". The premise is original (does not copy any reference's premise). Safe for all ages. |

Pass: ≥85 overall, above the previous episode's script score, and no category under 75. Lint first with `python3 tools/script_lint.py <narration.json>`.

## Calibration history
| Script | Overall | Notes |
|---|---|---|
| r01 (821K) | 95.0 | anchor |
| r04 (767K) | 89.8 | anchor |
| r12 (1.18M) | 88.9 | anchor |
| t1 (114K) | 57.6 | anchor (weak) |
| ep01 Shadow Town | 49.0 | no loved one, no clock, no climax, threat ending |
| ep02 Sorry Shrinks v1 | 77.9 | twist guessable at the vault slam |
| ep02 Sorry Shrinks v2 | 85.3 | Milo refuses; hidden-motive twist |
| ep02 Sorry Shrinks v3 | ~88.5 (est.) | logic and consistency polish |
