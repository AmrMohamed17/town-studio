# Pacing & editing report: batch 2 (12 reels) + batch 1 (6) + our episode 1

**Method.** Words come from Whisper small.en (`*.words.json`); our episode was transcribed the same way (`ep1/ep1.words.json`), but the tables use the exact `timeline.json` word times (`ep1t`). Cuts come from my own detector (`cuts.py`): a per-frame ffmpeg scene score, then an adaptive peak test (score ≥0.3, or ≥0.12 and 5× the local median), with cuts merged inside 0.3 s. The supplied `cuts/rNN.txt` (scene>0.3) misses about 70% of the real cuts in dark scenes: r04 has 13 there, and 52 real ones that I checked on frame pairs in `chk/r04a.jpg`; r10 has 27 there and 95 real ones (`chk/r10a.jpg`). In those checks about 10% of my cuts were false (rain, lighting changes). Cut placement measured on Whisper times over-counts "inside a word" by about 15 points: for ep1 it gives 17% against a true 1%. Likes vs. metric is a Spearman correlation over n=18, and likes are confounded by channel size, so treat it as a direction only. Files: `metrics.json` (everything per reel), `tables.md`, `rhythm.txt` (rhythm.py on all words.json files), `phases.json` and `rehooks.json` (hand annotation), `cuts.json`.

Phase codes: R = rule setup, X = examples, P = protagonist's problem, M = mystery/escalation, T = twist/reveal, E = explanation, C = ending/CTA.

## 1. Per-reel measurements
### A. Narration rhythm (Whisper small.en words; ep1 = timeline.json words)
| reel | likes | dur s | words | w/s | syl/s | syl/s Q1/Q2/Q3/Q4 | sent syl/s med (p10-p90, CV) | comma gap | sent gap med [p25-p75] | sent gaps >0.6 s | pause % | act-change gaps s | longest gap (s @ t, context) | first word / tail s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| r03 | 2.89M | 91.1 | 299 | 3.28 | 4.32 | 4.3/4.17/4.92/3.87 | 6.49 (4.76-8.65, 0.24) | 0.18 | 0.25 [0.18-0.33] | 17% | 36 | 0.3, 1.8, 0.3, 0.2, 0.6, 3.82, 0.26 | 3.82 @ 60.6 "wrapping my tie. | So tonight," | 0.0 / 1.83 |
| r12 | 1.18M | 140.2 | 644 | 4.59 | 6.03 | 5.85/6.53/6.16/5.56 | 6.96 (6.0-8.62, 0.15) | 0.17 | 0.24 [0.18-0.3] | 1% | 17 | 0.28, 0.18, 0.32, 0.42, 0.62, 0.34 | 0.62 @ 118.6 "wasn't. Henry froze. | Jonas never" | 0.0 / -0.07 |
| t7 | 1.12M | 123.7 | 495 | 4.0 | 6.5 | 6.43/6.53/6.4/6.63 | 7.06 (6.07-8.28, 0.12) | 0.14 | 0.16 [0.1-0.2] | 0% | 9 | 0.12, 0.08, 0.14, 0.14, 0.08 | 0.38 @ 89.0 "proved her wrong? | Tears filled" | 0.0 / -0.07 |
| r01 | 0.82M | 112.2 | 492 | 4.38 | 5.73 | 6.02/6.06/4.99/5.84 | 6.61 (5.36-8.12, 0.19) | 0.14 | 0.18 [0.14-0.21] | 0% | 14 | 0.16, 0.0, 0.06, 0.0, 0.18, 0.12 | 0.48 @ 65.5 "started blinking red. | 300, 250," | 0.0 / 0.03 |
| r04 | 0.77M | 65.9 | 290 | 4.4 | 5.56 | 5.53/5.1/6.13/5.47 | 5.8 (5.0-7.05, 0.18) | 0.14 | 0.16 [0.14-0.22] | 0% | 12 | 0.52, 0.12, 0.22, 0.26, 0.12, 0.16 | 0.52 @ 6.6 "to the collector. | Dogs sleep" | 0.0 / 0.21 |
| r06 | 0.71M | 127.8 | 373 | 2.92 | 3.93 | 4.16/4.1/3.57/3.88 | 5.17 (3.87-7.72, 0.26) | 0.33 | 0.5 [0.44-0.58] | 23% | 31 | 0.74, 0.44, 0.78, 0.42, 0.62, 0.46 | 0.78 @ 46.6 "She never remembers. | Then, in" | 0.0 / 1.15 |
| r11 | 0.66M | 54.9 | 206 | 3.75 | 4.96 | 5.32/4.88/4.74/4.88 | 5.78 (4.44-7.39, 0.19) | 0.2 | 0.26 [0.24-0.31] | 0% | 21 | 0.34, 0.26, 0.3 | 0.5 @ 32.6 "hit 11 .59. | Neither of" | 0.0 / -0.03 |
| r10 | 0.64M | 147.5 | 714 | 4.84 | 6.27 | 6.75/6.32/6.13/5.88 | 7.29 (5.56-8.63, 0.17) | 0.14 | 0.16 [0.14-0.22] | 1% | 18 | 0.12, 0.1, 0.14, 0.14, 0.14 | 1.14 @ 57.2 "than the others, | and one" | 0.0 / 0.05 |
| t6 | 0.63M | 140.2 | 611 | 4.36 | 5.87 | 5.9/5.73/5.85/5.99 | 6.57 (5.5-7.75, 0.16) | 0.12 | 0.16 [0.1-0.22] | 0% | 15 | 0.06, 0.24, 0.18, 0.1, 0.1, 0.0 | 0.58 @ 9.7 "everything. Cars, boats, | tunnels, every" | 0.0 / 0.05 |
| r09 | 0.54M | 174.3 | 724 | 4.15 | 5.4 | 5.53/5.26/5.58/5.26 | 7.14 (5.8-8.55, 0.19) | 0.2 | 0.3 [0.24-0.42] | 4% | 24 | 0.38, 0.5, 0.42, 0.48, 0.56, 0.44, 0.5 | 1.22 @ 140.1 "up an orange. | 50 ,000." | 0.0 / 0.12 |
| t4 | 0.43M | 126.9 | 498 | 3.93 | 5.77 | 5.74/5.27/6.4/5.68 | 6.43 (5.38-7.63, 0.17) | 0.26 | 0.28 [0.2-0.32] | 0% | 16 | 0.28, 0.32, 0.3, 0.4 | 0.5 @ 57.5 "John? I replied, | no, I" | 0.0 / 0.25 |
| r07 | 0.28M | 163.3 | 742 | 4.54 | 5.6 | 5.98/5.49/5.44/5.51 | 6.45 (5.17-7.97, 0.16) | 0.14 | 0.22 [0.18-0.26] | 0% | 20 | 0.18, 0.26, 0.24, 0.24, 0.24, 0.22, 0.2 | 0.42 @ 66.9 "with a cage. | Feast night." | 0.0 / 0.12 |
| r02 | 0.21M | 155.1 | 549 | 3.54 | 4.69 | 4.92/4.8/4.56/4.46 | 5.0 (4.42-5.95, 0.12) | 0.22 | 0.29 [0.22-0.4] | 11% | 15 | 0.22, 0.32, 0.5, 0.28, 0.22, 0.84 | 1.12 @ 149.6 "off the sun. | So tell" | 0.0 / 1.79 |
| r08 | 0.20M | 82.0 | 336 | 4.1 | 5.41 | 4.73/5.27/6.49/5.17 | 7.33 (5.87-10.0, 0.22) | 0.24 | 0.48 [0.38-0.58] | 19% | 33 | 0.7, 0.48, 0.56, 0.0, 0.58 | 0.74 @ 50.9 "see himself glow. | Tonight, he" | 0.0 / 0.34 |
| t2 | 0.19M | 78.0 | 256 | 3.28 | 4.53 | 4.93/3.8/4.67/4.72 | 6.73 (4.15-8.33, 0.24) | 0.3 | 0.46 [0.36-0.52] | 5% | 31 | 0.54, 0.56, 0.38, 0.46, 0.54 | 1.86 @ 70.4 "me right now. | Now look" | 0.0 / 0.09 |
| r05 | 0.16M | 151.9 | 471 | 3.1 | 4.03 | 4.21/4.14/4.19/3.58 | 5.6 (4.19-7.54, 0.24) | 0.3 | 0.4 [0.34-0.5] | 14% | 31 | 0.0, 0.38, 0.64, 2.34, 0.48 | 2.34 @ 122.3 "Dr. Cairo Cracker. | I looked" | 0.0 / 2.59 |
| t5 | 0.12M | 123.6 | 434 | 3.51 | 4.44 | 4.59/4.66/4.56/3.95 | 5.81 (4.68-6.96, 0.18) | 0.28 | 0.43 [0.3-0.54] | 12% | 25 | 0.98, 0.58, 0.62, 0.58, 0.48 | 0.98 @ 3.6 "true by sunrise. | My name" | 0.0 / 1.07 |
| t1 | 0.11M | 88.0 | 328 | 3.73 | 4.87 | 5.14/4.77/5.32/4.23 | 6.14 (5.32-7.42, 0.19) | 0.24 | 0.46 [0.36-0.52] | 13% | 25 | 0.36, 0.66, 0.28, 0.46, 1.22 | 1.22 @ 67.9 "me right now. | You've been" | 0.0 / 1.37 |
| ep1t | - | 93.0 | 312 | 3.36 | 4.24 | 4.73/4.73/3.96/3.53 | 5.94 (4.68-7.6, 0.19) | 0.2 | 0.4 [0.31-0.58] | 22% | 32 | 0.26, 0.58, 0.56, 0.57, 0.86, 0.7 | 1.31 @ 48.5 "bed. Three times. | For three" | 0.3 / 1.59 |

### B. Shots and cut placement (own scene detector, verified on frame pairs; whisper-based placement over-counts "inside word" by ~15 pts: ep1 Whisper 17% vs true 1%)
| reel | shots | mean | median | p10-p90 | min | max (@t) | <1 s | >3 s | mean shot by quarter | first 10 s | 20% before reveal | 10% after reveal | cuts at sentence end / comma / between words / inside word | cut lead before next word (med) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| r03 | 70 | 1.3 | 1.12 | 0.5-2.1 | 0.37 | 3.03 (@78.0) | 46% | 1% | 1.18/1.21/1.43/1.43 | 1.33 | 1.25 | 1.49 | 68/9/6/12 | 0.12 |
| r12 | 97 | 1.45 | 1.33 | 0.9-2.05 | 0.43 | 3.0 (@11.0) | 21% | 0% | 1.5/1.32/1.49/1.49 | 1.68 | 1.46 | 1.88 | 43/15/30/12 | 0.01 |
| t7 | 63 | 1.96 | 1.63 | 0.87-3.53 | 0.53 | 10.23 (@89.1) | 21% | 13% | 1.47/1.75/2.23/2.89 | 1.93 | 4.05 | 2.18 | 27/6/27/39 | 0.05 |
| r01 | 97 | 1.16 | 1.07 | 0.4-1.91 | 0.3 | 3.02 (@39.6) | 42% | 1% | 1.31/1.38/0.8/1.38 | 1.6 | 0.78 | 1.34 | 46/22/18/15 | 0.08 |
| r04 | 53 | 1.24 | 1.17 | 0.42-1.96 | 0.33 | 4.35 (@61.5) | 34% | 4% | 1.11/1.08/1.33/1.55 | 1.11 | 1.79 | 1.11 | 29/25/17/29 | 0.13 |
| r06 | 67 | 1.91 | 1.9 | 0.43-3.3 | 0.27 | 5.57 (@50.6) | 27% | 19% | 1.73/2.29/2.29/1.55 | 1.88 | 2.73 | 2.07 | 61/2/18/20 | 0.01 |
| r11 | 26 | 2.11 | 1.42 | 0.57-4.17 | 0.43 | 8.0 (@44.7) | 35% | 23% | 1.64/3.6/1.63/2.93 | 1.26 | 1.62 | 4.22 | 40/32/4/24 | 0.13 |
| r10 | 95 | 1.55 | 1.47 | 0.83-2.43 | 0.5 | 3.73 (@140.6) | 19% | 4% | 1.57/1.63/1.51/1.51 | 2.09 | 1.38 | 2.06 | 20/6/49/24 | 0.03 |
| t6 | 127 | 1.1 | 0.87 | 0.43-2.28 | 0.33 | 3.6 (@19.7) | 57% | 4% | 1.1/0.83/1.46/1.21 | 0.88 | 1.48 | 1.21 | 33/9/33/25 | 0.02 |
| r09 | 115 | 1.52 | 1.42 | 0.93-2.24 | 0.5 | 3.18 (@70.5) | 16% | 1% | 1.6/1.48/1.58/1.42 | 1.94 | 1.45 | 1.57 | 82/10/0/9 | 0.12 |
| t4 | 77 | 1.65 | 1.47 | 0.5-3.08 | 0.3 | 4.87 (@19.3) | 30% | 12% | 1.52/2.3/1.39/1.57 | 1.71 | 1.8 | 1.32 | 33/7/41/20 | 0.02 |
| r07 | 145 | 1.13 | 1.05 | 0.67-1.66 | 0.45 | 2.9 (@156.0) | 42% | 0% | 1.13/1.14/1.12/1.12 | 1.24 | 1.05 | 1.25 | 65/26/6/3 | 0.08 |
| r02 | 58 | 2.67 | 2.17 | 0.76-4.74 | 0.37 | 7.8 (@15.8) | 14% | 38% | 2.66/2.81/3.29/2.18 | 2.67 | 2.95 | 2.22 | 40/21/16/23 | 0.16 |
| r08 | 77 | 1.06 | 1.07 | 0.6-1.53 | 0.37 | 2.13 (@27.6) | 39% | 0% | 0.93/1.22/1.06/1.09 | 0.87 | 0.91 | 1.15 | 55/21/13/11 | 0.02 |
| t2 | 69 | 1.13 | 1.03 | 0.63-1.67 | 0.37 | 2.87 (@47.8) | 48% | 0% | 0.99/0.92/1.54/1.27 | 0.95 | 1.66 | 1.43 | 44/13/37/6 | 0.0 |
| r05 | 103 | 1.47 | 1.37 | 0.81-2.23 | 0.5 | 3.5 (@121.1) | 19% | 2% | 1.56/1.46/1.32/1.59 | 1.87 | 1.4 | 1.77 | 80/4/11/4 | 0.03 |
| t5 | 72 | 1.72 | 1.7 | 0.9-2.4 | 0.6 | 4.4 (@116.7) | 12% | 4% | 1.64/1.81/1.74/1.69 | 1.49 | 1.59 | 1.51 | 69/8/10/13 | 0.12 |
| t1 | 42 | 2.09 | 1.92 | 1.21-3.1 | 0.3 | 5.73 (@68.4) | 5% | 14% | 1.75/1.98/1.98/3.1 | 1.78 | 1.83 | 2.46 | 71/7/15/5 | 0.06 |
| ep1t | 71 | 1.31 | 1.2 | 0.57-2.2 | 0.3 | 2.73 (@17.6) | 34% | 0% | 1.38/1.44/1.2/1.24 | 1.69 | 1.11 | 1.88 | 70/1/24/1 | 0.04 |

### C. Story phases (start s; seconds and % of runtime) and retention
| reel | phases: start s -> dur s (%) | P (problem) at % | M (mystery) at % | reveal s (% runtime) | stakes line at s | re-hooks/min, median / max interval s | ending |
|---|---|---|---|---|---|---|---|
| r03 | R 0->9.0 (10%); P 9.0->5.5 (6%); X 14.5->29.1 (32%); M 43.6->9.4 (10%); T 53.0->4.6 (5%); E 57.6->6.9 (8%); M2 64.5->13.6 (15%); C 78.1->13.0 (14%) | 10% | 48% | 53.0 (58%) | 4.1 | 24.4, 2.2 / 5.5 | callback of line 1 ('while you were out partying, by the way') |
| r12 | R 0->3.0 (2%); X 3.0->9.6 (7%); P 12.6->20.7 (15%); M 33.3->69.0 (49%); T 102.3->16.9 (12%); E 119.2->13.8 (10%); C 133.0->7.2 (5%) | 9% | 24% | 102.3 (73%) | 3.0 | 20.1, 2.6 / 6.4 | final line reframes the key word ('Mine') |
| t7 | R 0->9.9 (8%); X 9.9->14.3 (12%); P 24.2->38.2 (31%); M 62.4->43.1 (35%); T 105.5->7.2 (6%); E 112.7->11.0 (9%) | 20% | 50% | 109.2 (88%) | 13.8 | - | ends on twist explanation |
| r01 | R 0->11.5 (10%); X 11.5->8.6 (8%); P 20.1->24.1 (21%); M 44.2->39.2 (35%); T 83.4->3.2 (3%); E 86.6->18.7 (17%); C 105.3->6.9 (6%) | 18% | 39% | 84.5 (75%) | 7.6 | 10.7, 4.6 / 12.5 | inversion: whole town walks on hands (rule flipped) |
| r04 | R 0->7.1 (11%); X 7.1->8.7 (13%); P 15.8->5.1 (8%); M 20.9->18.5 (28%); T 39.4->9.6 (15%); E 49.0->6.0 (9%); C 55.0->10.9 (16%) | 24% | 32% | 42.3 (64%) | 3.1 | 16.4, 3.0 / 6.0 | rule line repeated as payoff + final image |
| r06 | R 0->19.7 (15%); X 19.7->14.8 (12%); P 34.5->12.9 (10%); M 47.4->33.4 (26%); T 80.8->11.0 (9%); E 91.8->26.0 (20%); C 117.8->10.0 (8%) | 27% | 37% | 80.8 (63%) | 7.4 | 14.6, 3.8 / 9.2 | 4th wall: 'two minutes are up and you're still here. Go ahead, swipe.' |
| r11 | R 0->16.5 (30%); P 16.5->14.2 (26%); M 30.7->13.4 (24%); T 44.1->10.8 (20%) | 30% | 56% | 48.0 (87%) | 13.8 | 20.8, 2.7 / 4.8 | ends on reveal line 'It was him.' |
| r10 | R 0->18.7 (13%); P 18.7->18.7 (13%); M 37.4->64.1 (43%); T 101.5->3.0 (2%); E 104.5->2.2 (1%); C 106.7->40.8 (28%) | 13% | 25% | 102.4 (69%) | 6.4 | 22.0, 2.7 / 6.4 | rule broken by everyone (step up) |
| t6 | R 0->8.1 (6%); X 8.1->6.6 (5%); P 14.7->8.7 (6%); M 23.4->89.2 (64%); T 112.6->6.1 (4%); E 118.7->18.9 (13%); C 137.6->2.6 (2%) | 10% | 17% | 118.7 (85%) | 14.7 | - | final clue explained (beeping = heart monitor) |
| r09 | R 0->4.5 (3%); X 4.5->7.0 (4%); P 11.5->34.9 (20%); M 46.4->31.5 (18%); T 77.9->12.7 (7%); E 90.6->13.5 (8%); T2 104.1->17.2 (10%); C 121.3->53.0 (30%) | 7% | 27% | 81.2 (47%) | 4.5 | 16.2, 3.3 / 7.2 | moral line reframes rule |
| t4 | R 0->16.4 (13%); P 16.4->14.2 (11%); M 30.6->69.7 (55%); T 100.3->10.2 (8%); C 110.5->16.4 (13%) | 13% | 24% | 101.9 (80%) | 4.4 | - | cliffhanger / part 2 setup |
| r07 | R 0->7.3 (4%); P 7.3->14.4 (9%); X 21.7->32.4 (20%); M 54.1->54.3 (33%); T 108.4->38.7 (24%); T2 147.1->2.4 (1%); E 149.5->6.1 (4%); C 155.6->7.7 (5%) | 4% | 33% | 147.1 (90%) | 1.7 | 17.6, 3.0 / 9.0 | sting: monster uses my voice on the radio |
| r02 | R 0->18.8 (12%); X 18.8->21.3 (14%); P 40.1->14.0 (9%); M 54.1->34.2 (22%); T 88.3->42.6 (27%); E 130.9->14.3 (9%); C 145.2->9.9 (6%) | 26% | 35% | 119.7 (77%) | 16.2 | 7.7, 6.9 / 14.5 | CTA question to viewer |
| r08 | R 0->4.4 (5%); X 4.4->7.9 (10%); P 12.3->7.0 (9%); M 19.3->38.4 (47%); T 57.7->18.3 (22%); C 76.0->6.0 (7%) | 15% | 24% | 68.0 (83%) | 4.4 | 19.8, 2.9 / 5.6 | ominous look, no line |
| t2 | R 0->6.3 (8%); X 6.3->9.8 (13%); P 16.1->22.4 (29%); M 38.5->23.0 (29%); T 61.5->6.9 (9%); C 68.4->9.6 (12%) | 21% | 49% | 61.5 (79%) | 10.5 | - | 4th wall: don't swipe |
| r05 | R 0->9.4 (6%); P 9.4->11.9 (8%); M 21.3->86.9 (57%); T 108.2->16.4 (11%); E 124.6->12.4 (8%); C 137.0->14.9 (10%) | 6% | 14% | 121.1 (80%) | 3.5 | 10.3, 5.7 / 11.4 | second gag (toes) |
| t5 | R 0->4.6 (4%); P 4.6->9.1 (7%); X 13.7->28.9 (23%); M 42.6->59.9 (48%); T 102.5->14.3 (12%); C 116.8->6.8 (6%) | 4% | 34% | 106.3 (86%) | 22.0 | - | quiet callback (name on wall, hall light) |
| t1 | R 0->7.0 (8%); X 7.0->6.8 (8%); P 13.8->22.6 (26%); M 36.4->25.7 (29%); T 62.1->7.0 (8%); C 69.1->18.9 (21%) | 16% | 41% | 62.1 (71%) | 13.8 | - | 4th wall + rule repeated as loop |
| ep1t | R 0->3.9 (4%); X 3.9->19.6 (21%); P 23.5->20.7 (22%); M 44.2->21.1 (23%); T 65.3->5.3 (6%); E 70.6->10.3 (11%); C 80.9->12.1 (13%) | 25% | 48% | 66.9 (72%) | 14.2 | 22.6, 2.3 / 6.3 | 4th wall: look at your shadow |

## 2. Cross-reel patterns (likes)

Reference medians are over 18 reels. The top 4 are r03 (2.89M), r12 (1.18M), t7 (1.12M) and r01 (0.82M); the bottom 6 are t1, t5, r05, t2, r08 and r02 (0.11-0.21M).

| metric | ref median [min-max] | top-4 | bottom-6 | Spearman vs likes | ep1 |
|---|---|---|---|---|---|
| sentence gap median s | 0.27 [0.16-0.50] | **0.21** | 0.42 | **-0.61 (p=0.01)** | **0.40** |
| comma gap median s | 0.20 [0.12-0.33] | **0.16** | 0.26 | **-0.56 (p=0.02)** | 0.20 (p75 0.31) |
| sentence gaps >0.6 s | 2.5% | 4.5% | 12% | - | **22%** |
| pause share of speech span | 20% [9-36] | 19% | 27% | -0.37 | **32%** |
| syl/s overall | 5.41 [3.93-6.50] | **5.65** | 4.66 | +0.39 (p=0.11) | **4.24** |
| syl/s inside sentences (median) | 6.47 [5.0-7.33] | 6.78 | 6.10 | +0.21 | 5.94 |
| words/s | 3.96 [2.92-4.84] | 4.06 | 3.54 | +0.34 | 3.36 |
| syl/s Q4 ÷ Q1 | 0.94 [0.82-1.09] | 0.96 | 0.92 | +0.34 | **0.75** |
| act-change gap median s | 0.31 | 0.21 | 0.49 | - | 0.57 |
| first word / tail after last word s | 0.0 / 0.16 | 0.0 / 0.43 | 0.0 / 1.21 | - | **0.30 / 1.59** |
| shot mean / median s | 1.50 / 1.40 | 1.47 / 1.29 | 1.69 / 1.54 | -0.06 / -0.17 | 1.31 / 1.20 |
| shots <1 s / >3 s | 28% / 4% | 33% / 4% | 23% / 10% | - | 34% / **0%** |
| longest shot s | 3.7 | 4.8 | 4.4 | - | **2.7** |
| cut lead before next word s | 0.06 | 0.07 | 0.07 | - | 0.04 |
| problem starts at % runtime | 14% | 14% | 15% | +0.22 | **25%** |
| mystery starts at % / lasts % | 34% / 32% | 40% / 36% | 33% / 39% | - (a norm, not a predictor) | 48% / **23%** |
| reveal at % runtime | 78% [47-90] | 74% | 79% | -0.29 | 72% |
| stakes line at s | 6.9 | 7.1 | 11.7 | -0.28 | **14.2** |
| re-hooks per min (batch 2) | 17 | 20 (r03 24, r12 20) | 13 (r02 7.7, r05 10.3) | +0.43 | 22.6 |

What the most-liked reels do differently:
1. **They read without gaps.** Tight sentence and comma gaps are the only significant predictors: t7 0.16/0.14 s, r01 0.18/0.14, r12 0.24/0.17, r04 0.16/0.14. Every reel with a median sentence gap ≥0.40 s has ≤0.71M likes, and five of the six such reels are in the bottom group: r05, r08, t1, t2, t5 (r06 0.50 is the exception at 0.71M).
2. **Fast and level to the end.** Top reels run 5.6-6.5 syl/s and never slow in the last quarter: t7 goes 6.43→6.63 and r12 5.85→5.56. They slow down by cutting less (holding the picture), not by speaking slower.
3. **The problem comes early.** "But I'm different / my problem" lands at 9-18% of runtime (r12 12.6 s "Henry's first word was fast… Then there was Jonas"; r03 9.0 s; r01 20.1 s of 112 s). Mystery and escalation then fill 25-49% of runtime (r12 33-102 s). Note that the bottom reels have just as much mystery (39%), so its length is a norm, not a predictor.
4. **The edit is a steady grid plus one or two deliberate holds.** Shot length is flat across the video: r12 1.3-1.5 s in every quarter, r07 1.0-1.3, r03 1.2-1.4. There is no general speed-up toward the twist. The deviations are purposeful:
   - action climax at 0.7-0.8 s: r01 at 60-75 s during the run and countdown, t6 at 30-40 s;
   - a hold before or at the reveal: t7 holds one static 10.2 s shot of the patient dying (89.1-99.3 s) right before the twist; r12 uses 2-3 s flashback shots at 97-116 s; r11 holds an orbiting 8 s shot on the reveal at 44.7 s; r06 holds 2.7-4 s shots on the "white line in the sky" at 45-60 s.
5. **Cuts follow speech.** 45% of cuts sit in sentence gaps, the rest just before the noun being named. r04 at 1.7-9.5 s cuts on "chalk", "dogs", "circles", "cars", "boxes", one shot per noun. The median lead before the next word is 0.06 s.
6. **The reveal lands at 58-75% in the batch-2 top reels, then the protagonist acts on it.** Payoffs: r01 walks on her hands to the river at 86-105 s; r04 closes the circle at 46-55 s; r03 gets a second act at 64-88 s. The bottom reels reveal later (r08 83%, r05 80%) and end on an explanation or a gag.
7. **Re-hooks every 2-3 s, never more than 6.4 s.** r03 median 2.2 s / max 5.5; r12 2.6 / 6.4; r10 2.7 / 6.4. The weakest reel, r02, has gaps of 6.9 s median and 14.5 s max. Batch-2 reels with countdowns or time markers: r01 "300, 250 … 0" (66-77 s), r03 "Four seconds / Two seconds / One second" (24-41 s), r09 "Day three / five / seven" (65-71 s), r10 "One. Zero. Ding" (86 s), r11 "11:59 … 12 o'clock" (31-40 s). Closing callbacks to the first 10-30 s: r03 87.3 s, r04 49.0 s, r12 134.9 s, t1 83.8 s, r09 171.3 s. The fourth-wall endings (r06, t1, t2) are mid-pack in likes, and part-2 cliffhangers (r02, t4) are not a top-reel trait.
8. **Silence is rare and placed before a payoff.** The full mix sits below -50 dBFS for ≤0.2% of the runtime in 17 of 18 reels. The longest narration gap is normally the beat right before the payoff: r09 1.22 s before "50,000" (80%), t2 1.86 s before "Now look" (90%), r05 2.34 s after the business card (80%). r03's 3.8 s gap at 59-64 s is filled by a sung "Ahhh… almost", not silence.

## 3. Rules to adopt (ranked)

1. **Sentence gap: 0.16-0.26 s median measured, ≤5% of gaps over 0.6 s.** Allow at most two deliberate gaps of 0.7-1.3 s, both in the last 25%, right before the reveal or payoff line, and fill them with SFX or music. Evidence: rho -0.61; t7 0.16, r01 0.18, r12 0.24 against bottom t1 0.46 and r08 0.48.
2. **Comma or intra-sentence gap: 0.12-0.18 s.** Evidence: rho -0.56; r01, r04, r07 and r10 all at 0.14.
3. **Act-change gap: 0.15-0.35 s, no bigger than a sentence gap plus 0.1 s.** A new act is signalled by the picture and the music, not by silence. Evidence: r01 0-0.18, t7 0.08-0.14, r10 0.10-0.14.
4. **Speech rate: 5.2-6.2 syl/s overall (4.0-4.6 w/s), and a median of 6.4-7.2 syl/s inside sentences.** Evidence: top-4 5.65 / 6.78; r10 6.27 / 7.29; r12 6.03 / 6.96.
5. **No slowdown in the second half: syl/s Q4 ÷ Q1 ≥ 0.90.** Slow at most one line, the reveal line, to about 85% of normal pace. Evidence: refs median 0.94; t7 1.03, r12 0.95.
6. **The first word starts within 0.1 s of frame 0, and the video ends ≤0.3 s after the last word** (≤1.5 s only for a musical button). Evidence: first word at 0.0 s in 18/18 reels; tail ≤0.34 s in 12/18; r12 and t7 cut at -0.07 s.
7. **Shots: mean 1.1-1.5 s, median 1.0-1.4 s, 25-45% under 1 s, p90 ≤2.1 s, flat across the video.** Evidence: r12 1.45 / 1.33, r03 1.30 / 1.12, r01 1.16 / 1.07, with every quarter within ±15%.
8. **One or two deliberate holds of 3-5 s**: one on the plant or clue, one at or just before the reveal. Pair a hold with a slow push-in or orbit. Evidence: t7 10.2 s at 89 s; r01 3.0 s at 39.6 s (handstand plant); r12 3.0 s at 11 s and 2.9 s at 97 s; r11 8 s orbit at 44.7 s.
9. **Phase-dependent cutting.** Action climax: 0.7-0.9 s shots (r01 0.69-0.77 s at 60-75 s). Reveal: 10 s at 1.5-2× the baseline, then back to the baseline.
10. **Cut placement: 45-70% of cuts in sentence gaps, 0.03-0.12 s before the next word onset.** In any line over 2.2 s, add one mid-line cut in the word gap before the key noun, so the picture shows the thing as it is named. Evidence: r04 at 1.7-9.5 s; median lead 0.06 s.
11. **The stakes line ("…or you vanish / turn to stone") lands within 8 s.** Evidence: r07 1.7 s, r12 3.0, r04 3.1, r05 3.5, r08 4.4, r01 7.6.
12. **The protagonist's problem starts by 10-15% of runtime (≤15 s).** Keep examples to 3-4 lines and ≤10 s. Evidence: r12 9%, r03 10%, refs median 14%.
13. **Mystery/escalation lasts ≥30% of runtime (refs median 32%, every top reel ≥25%; ep1 23%), with a new clue or turn every ≤7 s and at least one countdown or numbered time marker.** Evidence: r12 49%, r01 35% with its 300→0 countdown, r10 43%.
14. **The reveal lands at 60-78% of runtime, followed by 15-30% of payoff in which the protagonist acts.** End with a line that reuses a phrase from the first 30 s. Evidence: r03 58%, r04 64%, r12 73%, r01 75%; callbacks in r03, r04, r12, t1.
15. **Re-hooks: median ≤3 s, max ≤7 s between new questions or turns, 15-25 per minute.** Evidence: r03 24/min, r10 22, r12 20; the weakest reel r02 has 7.7.
16. **The mix never drops out:** ≤0.3% of frames under -50 dBFS. Duck the music by about 15 dB for a silent beat instead of muting it. Evidence: 17/18 reels at ≤0.2%.
17. **Length 95-150 s, 400-650 words.** Duration itself does not predict likes (rho -0.08), but at rule-4 speed a 93 s cut holds only ~310 words, too few for a mystery act of ≥30%.

## 4. Gaps in episode 1 and the fix for each

Measured on `timeline.json` words and the v8 render. Notes on the current `build_vo2.py`:
- Measured gap ≈ (GAP + 0.06) / TEMPO, because each segment keeps 0.03 s of silence at both ends. GAP .24 at TEMPO 1.07 measures 0.28 s, which is the minimum observed.
- The `GAP.update` dict holds 0.3-1.0 s values for 25 beats.

| # | Gap (ep1 value → target) | Where | Fix |
|---|---|---|---|
| 1 | Sentence gap median **0.40 s, 22% over 0.6 s** → 0.18-0.24 s, ≤5% | All acts. Worst gaps (s): 3→4 0.87, 45→46 0.86, 25→26 0.72, 49→50 0.71, 50→51 0.70, 39→40 0.70, 20→21 0.69, 43→44 0.67 | `build_vo2.py`: `GAP={i:.13 for i in live}`. Delete the whole `GAP.update(...)` line and replace it with `{32:.85, 44:.75, 53:.65}` (knocks with SFX, before "because I am one", before "Now look"). Give each act change (A→B, B→C, C→D, D→E) .24. At TEMPO 1.10 this measures ≈0.17 s per sentence, 0.27 s per act change and 0.65-0.83 s for the three deliberate gaps. |
| 2 | Intra-sentence or comma gaps 0.30-0.41 s (beats 0, 20, 36, 48, 49, 50; p75 0.31) → ≤0.18 s | Inside beats | `CAP=.26` → `CAP=.14`. Breaths are above the silence threshold and so are not capped: raise `thr` from `-38` dB to about `-32` dB relative to the maximum, keep the 25 ms fades, and listen for clipped word tails. |
| 3 | Speed **4.24 syl/s overall, 5.94 inside sentences** → ≥5.2 / ≥6.4 | Whole take | The styles already ask for a fast read, yet the take still measures 5.94 inside sentences. Add an explicit target such as "about 190 words per minute, no breaths between sentences" to every style, and gate the raw take: run `transcribe.py` + `rhythm.py` on `audio/narr2_X.wav` and re-take if the median sentence syl/s is under 6.2. Then TEMPO 1.07 → 1.10, and no higher than 1.12 to avoid atempo artefacts. Rules 1-3 alone raise overall syl/s by about 18%. |
| 4 | **Q3/Q4 slowdown 4.73 → 3.96 → 3.53 syl/s** (Q4/Q1 0.75) → ≥0.90 | Acts D/E: beats 46-50 at 4.5-4.7 syl/s; CTA (C phase) at 3.7 syl/s | The `narration2.json` styles already say "fast-paced", but D ("quiet, cold realization") and E ("calm and sinister") still come out at 4.5 and 3.7 syl/s. Change D to "urgent, tense, fast-paced, same speed as act C" and E to "sly, conspiratorial, brisk, same speed, clear and audible"; drop "quiet" and "calm". Measure each act with `rhythm.py`. Delete `SLOW={43:.85,39:.88}`: it time-stretches single beats, against lesson 1. If anything is slowed, only the reveal line 45 "because I am one" gets about 0.85×. |
| 5 | First word at **0.30 s** → ≤0.05 s | Beat 0 | `build_vo2.py`: `lead=.05` → `lead=0`, and set `src0=max(0,first-.02)`. Show the first caption on frame 0. |
| 6 | Tail **1.59 s** after "lying down?" → ≤0.3 s, or a 1.0-1.5 s music button | End | `total=len(...)/48000+.6` → `+.25`. Hard-cut the last shot (beat 56) at `total`. |
| 7 | Problem starts at **23.5 s (25%)** → ≤13 s (≤14%) | Act A runs 0-23 s with 10 lines | In `narration2.json` cut or merge beats 1 "Just a little", 3 "A big one adds a whole step" and 5 "She says she loves her job", and fold 13-16 (Mr. Grey) into two lines, so "But here's my problem" lands at about 11-13 s. |
| 8 | Stakes line at **14.2 s** ("Never step into a shadow…") → ≤8 s | Act A | Move the danger rule to line 2 (about 3-4 s) and put the examples after it. |
| 9 | Mystery act **21 s (23%)** → ≥30% (≥30 s at ~105 s runtime) | Act C, 44-65 s | Add 4-6 escalation beats (+12-18 s, about 60-90 words): a second clue, a rule-breaking attempt, and a countdown or time marker (for example the knocks counting up night by night, or a number). This also restores the runtime that rules 1-4 remove: the same script with tight gaps is about 79 s. |
| 10 | No shot over 3 s (max 2.73) → 1-2 deliberate holds of 3-5 s | Reveal beats 44-45; plant beat 30 or 35 | In `film.js`, merge `S(44,45,…)` and `S(45,46,…)` into one held push-in, `S(44,46,0,1,'bedroom',…)`, giving about 3.5 s with tight gaps. Optionally hold 3 s on the first reveal of the flat boy (beat 35-36) instead of the three 0.5-0.7 s splits `S(36,37,0,.33…)`, `S(36,37,.33,.66…)`, `S(36,37,.66,1…)`. |
| 11 | Shot grid fine (mean 1.31, median 1.20, 34% under 1 s), but no fast segment | Act C | Keep the 1.1-1.4 s grid. If the new escalation has a chase or panic beat, cut it at 0.7-0.9 s (2-3 `S()` per beat with `snap()` fractions). |
| 12 | Only 1% of cuts at commas, and some 2.0-2.3 s lines run as one shot: beat 4 "My teacher's shadow reaches the back of the classroom" (2.3 s), beat 14 "He walked right into the mayor's shadow, looking for his dog" (2.2 s), beat 33 "For three years, I pretended…" (2.1 s) | A, C | For lines over 2.0 s, add a split before the key noun or after the comma: for example `S(14,15,0,.6,…)` + `S(14,15,.6,1,…)` cutting to the dog or shadow, and likewise for 4 and 33. `snap()` already moves the split into the nearest word gap. Keep the 0.03-0.05 s pre-word lead. |
| 13 | CTA not intelligible: Whisper dropped "every word. Now look at the floor behind you" at 84.5-88 s, and the mix dips 0.8 s at 86.0 s | Act E | Re-take beats 53-54 at normal level and pace, and check with `transcribe.py` that every word is recognised. In `mix.py`, duck the bed by about 15 dB under the "Now look" gap instead of muting it. |
| 14 | Reveal at 72% ✓, re-hooks 22.6/min with a 6.3 s max ✓, cut lead 0.04 s ✓, 70% of cuts in sentence gaps ✓ | - | Keep. After the fixes, re-check that the reveal stays at 65-78% of the new runtime. |

Expected result after fixes 1-9: about 100-110 s, about 420 words, 4.0-4.3 w/s, sentence gap ≈0.18 s, Q4/Q1 ≈1.0, problem at ≈12% and the reveal at ≈70%.
