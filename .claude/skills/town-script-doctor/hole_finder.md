# Hole-finder prompt (one fresh agent per candidate)

You are a ruthless continuity editor. Find every logic hole in this short story script before an audience does.
Do not edit any file. Read `scripts/HOW_TO_WRITE.md` ("Logic check") in the repo at <repo> for the kind of holes the user has caught.

The rule of the world: <rule>
The script (A-E are acts):
---
<full script>
---

Check, and quote the line for each problem:
1. Who or what triggers the rule every time, and who resets it? Is it said?
2. For every example, joke and scene: who else is there, and what does the rule do to them at that moment? (Episode 4 had a date
   who "liked him better" while she was asleep too.)
3. Does every question get answered by the very next idea?
4. Can the narrator know or say each thing, given the twist? Does anyone act on knowledge they could not have?
5. Why can't anyone else solve the problem, and why can the narrator?
6. Does the twist contradict anything earlier, or need a fact that was never set up?
7. Anything a viewer would comment "but wait, why didn't they just ...?"
Reply: a list of holes (severity high/medium/low, the line, why, a one-line fix), then PASS (no high or medium holes) or FAIL.
