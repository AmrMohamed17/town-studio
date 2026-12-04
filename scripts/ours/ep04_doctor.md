# Episode 4 script doctor (2026-12-03)

Three rounds: 6 candidates, then 3 revised, then 2 final variants. Each tested by a fresh blind viewer (only the lines before the twist, 3 guesses) and a hole-finder. Full candidates in episodes/ep04/doctor/.

## baseline (current ep4, deaf): FAIL - guess #1 "deaf", predictability 8/10, solved at "flicking the lights"
## c5 Souvenir: FAIL - guess #1 "tourist's baby / adopted, not from town", predictability 7/10; "souvenir" line too heavy, "she" ambiguous after tourists; joke block drags
## c2 The Bird: PASS on the twist (none of the 3 guesses = "the bird was me"), but the climax plan was obvious (rocks, 8/10); "I can hit anything with a rock" gives the ending away
## c6 Grandpa: FAIL - guess #1 exactly "he's asleep before nine", 7/10; the "Grandpa" line contradicts "Except me"
## c1 Bored to Sleep: PASS - guesses: hears the bell / Jake fakes sleep / miscount; fix 7/10, twist open 4/10; "His socks" line unclear filler
## c3 Alarm Clock: FAIL (partial) - guess #2 "he literally becomes the town's alarm clock"; 8/10; hole raised: why not drag Mom out / call another town?
## c4 Not in This Town: PASS - guesses: deaf / he can sleep the town at will / miscount; 7/10; Pine Hill line does least work, fire 2 lines late
## common: every viewer predicts the climax plan (ring seven) after the bird line; joke block before the fire drags; "8:58" reads as breaking the rule for a beat
## round 2 c2b: FAIL - guess #1 exactly "the bird was the narrator with stones"; 7/10
## round 2 c1b: FAIL - guess #1 exactly the boring-story knockout (the clock-story line pointed at it); 7/10
## round 2 c4b: PARTIAL - guess #1 ring seven at the tower (wrong: he drags her 12 ft), guess #2 "his room is soundproofed, hence Mom's room rule" (the room as the cause, not the town line); 7/10. Solution unguessed.
## round 3 c4c: PASS - guesses: ring seven / deaf / recording of the seven chimes; 7/10 (the plan, not the twist)
## round 3 c4d: PASS - guesses: ring seven / deaf / chimes near Mom; 7/10 (the plan)
   c4d part 2: surprise 8/10, fair "mostly"; share lines: "Built different? Built past the line." / "And Jake still visits that cow."; weak: why not drag her to his room first; "three of me" vs dragging; show the hall line early without comment
   c4c part 2: surprise 8/10, fair "mostly"; hole: mustache line mixes "place" and "hearing" models of the sleep; share line: "My superpower? The only bed past the line. Mom gave it to me."

## Winner: c4d "Built Past the Line" with the round-3 hole fixes (episode4/doctor/final_c4d.json)

[A] In this town, when the bell rings nine, everyone falls asleep. Except me.
[A] You see, the old tower clock rings it every night. Hear it, and you drop. Nobody in town wakes until it rings seven.
[A] Mom says I'm just built different.
[A] Every night at nine, I watch the whole street drop from my window. Uncle Ray always lands in his hedge.
[A] And my cousin Jake fell asleep on his sled at nine. Woke up in a cow field, hugging a cow.
[C] Until one night, at 9:03, I smelled smoke. Mom had left a pan on. She was asleep on the couch.
[C] I could drag her. Not lift her. And the only door was through the kitchen fire.
[C] I called. Our firemen? Asleep. The next town's trucks? Forty minutes out. Mom didn't have four.
[C] So how do I wake someone nobody can wake?
[D] Here's the thing. My room isn't in this town.
[D] The town line cuts through our hall. Past it, the bell's just a bell.
[D] Jake's cow field? Out of town too. Out there, you wake up.
[D] Built different? Built past the line.
[D] There's room for one bed out there. Mom gave it to me. Said the couch was fine.
[E] So I dragged her down the hall. Twelve feet. Six. Three. One.
[E] Mom woke on my floor. We climbed out my window.
[E] Now Mom watches Ray hit the hedge with me.
[E] And Jake still visits that cow.

## Lessons
- Clues that point at the narrator's body or senses (hand language, lights, alarms) give a 'deaf' twist away; a twist about place (where he is) beat every guess.
- Viewers always predict the plan the rule hands them (ring seven). Let the solution come from the twist, not from the rule.
- A rule line that names the hiding place ("in my room by nine") is guessed; a habit that looks like a perk ("I watch the street drop from my window") is not.

---

# Episode 4 "The Mirror": flow rewrite doctor (2026-12-04)

The user's note on the preview: "the script feels broken, not like a story with a flow". Same story and characters, about 1:30, voice back to tempo 1.07.
Three rounds, each with 2 fresh blind viewers and a hole-finder, plus a final hole check. Scripts: `ep04_mirror_v8.txt` (final).

## v5 (327 words): FAIL
- Both viewers guessed "Leo is a ghost" (8/10 predictable); surprise 2/10.
- Giveaways: "after the pond thing", "nothing bad has ever happened to me on that pond", "for the first time in four years, somebody heard me".
- Holes:
  - Leo contradicts himself about the pond ("the pond thing" against "never in trouble").
  - Nobody guards Bea at 7:40.
  - "Nobody's talked to me" sits next to Bea's goodnight.
  - No rule for the exact minute.
  - Bea could hear him for 24 hours.
  - "Empty mirrors can hear each other" is invented at the end.
  - Leo leads his sister onto the ice: "he killed his sister".

## v6 (323 words): FAIL
- Both viewers guessed the ghost (7/10), but both expected Leo to SAVE her; her death and the reunion were the surprise (2-3/10).
- Holes:
  - Nothing said Bea would die by falling, so Leo's plan to hold her hand on the ice was a leap.
  - Leo still walks her to her death.
  - "Payback" and "talking to me again" conflict.
  - The doctor, car and Dad lines drag.

## v7 (336 words): FAIL (fewer holes)
- The plot change: Bea goes to the pond herself and Leo runs after her yelling "get off the ice".
- Viewers: ghost guessed (7/10); surprise 3-4/10 (the ending). One viewer read it as tragic, not his fault; another still felt she "skated toward his voice".
- "Then I remembered" got eye-rolls from both viewers.
- Holes:
  - She skates toward his voice onto his spot.
  - Bea could hear him for 24 hours.
  - The parents sleep with the door open.
  - Dad's keys line is ambiguous.
  - "Grandma's weirder" comes from nowhere.

## v8 (322 words): final hole check fixes applied
- She is already in the middle when he arrives; she hears him, laughs, and keeps counting (his shout does not pull her).
- The reveal is "Then I saw the hole. I'd seen it before. From underneath." (replaces "Then I remembered").
- "Nobody checked my mirror that morning" explains Leo's own death.
- "I always answer. She never hears."
- Dad dozes off and Mom is crying in the kitchen; Bea climbs out of her window.
- The car mirror stayed empty (replaces the doctor and Dad lines).
- A second roast: "Cousin Jake checks for a girlfriend. Still single."
- The drowning stays off screen.

## Lessons
- A ghost narrator who doesn't know is the most-guessed twist in this genre: sharp viewers call it by the middle in every version. The surprise has to live in what happens next (here: she is not saved, but she is not alone).
- Any line where the hero's action precedes the death reads as "he caused it". Put the death on the rule's clock with the hero trying to stop it.
- Every "can hear each other" rule needs a reason the hearing didn't start earlier.

## v9 (348 words): the user could not follow v8's ending
- The user's rule (2026-12-04): "assume the reader is simple, choose direct way to say what is meant, while making engaging".
- The ending now says it plainly: "Bea fell through." / "I'm dead. I've been dead for four years." / "Bea was standing next to me on the ice." / "It means nobody can see you anymore."
- A simple-reader check (13-year-old persona) retold the ending correctly.
- Lesson: hinted reveals ("I'd seen it before. From underneath.") lose this audience. Say the twist in plain words.
