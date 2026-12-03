---
name: town-script-doctor
description: Stress-test and improve an "In this town..." script with three independent subagents before the user sees it - a twist and hook designer, a blind first-time viewer who must fail to guess the twist, and a hole-finder who tests every line against the rule. Required for every script (the user's rule, 2026-12-03); also use when the user says a twist is predictable, a story has a hole, or asks to improve a hook or twist.
---

# Script doctor

The user's bar: **after watching, the viewer is surprised** (a twist nobody sees coming), **and nothing breaks the logic**.
The user caught three holes by hand in episode 4 (who rings the bell; a question not answered by the next line; jokes where the
other people should have been asleep), and said the deaf twist did not surprise them. This skill exists so that never happens again.

## The three agents (general-purpose subagents; prompts in this folder)
1. **Designer** (`designer.md`): reads the rules (`scripts/HOW_TO_WRITE.md`, `notes/playbook.md`, the viral scripts) and the premise,
   then writes 6-8 candidate twists, each a full ~1-minute script (190-240 words) in the 12 beats, plus 3 hook variants.
2. **Blind viewer** (`blind_viewer.md`): a fresh agent per candidate. It gets ONLY the lines before the twist (never the file, never
   the ending) and must name its 3 best guesses for the twist and the ending, and say how predictable it felt. Then it gets the rest and
   says whether it was surprised, whether the twist was fair (clues present), and where it stopped watching.
   **A candidate fails if any of the 3 guesses matches the twist.**
3. **Hole-finder** (`hole_finder.md`): gets the full script and the rule, and lists every hole. Fails the candidate on any hole it
   cannot answer from the script's own lines.

## Run it
1. Write the premise brief into `<scratchpad>/doctor/brief.md`: the rule, what is fixed (sets, cast, voice, length), what the user disliked.
2. Spawn the designer (foreground) with `designer.md` and the brief. It writes `<scratchpad>/doctor/candidates.json`:
   `[{id, logline, twist_line, twist_beat_index, beats:[{sec, role, text}], hooks:[...]}]`.
3. For each candidate, cut the script before the twist beat (`python3 tools/script_prefix.py candidates.json <id>`), then spawn, in
   parallel and in one message, one blind viewer per candidate and one hole-finder per candidate.
   Never show a blind viewer the file path, the twist, or another candidate.
4. Keep the candidates that pass both. Send the designer the failures (the guesses that matched, the holes) and ask for fixes;
   re-test the fixed ones with **new** blind viewers (an old one already knows the ending). Stop after 3 rounds.
5. Score the survivors: surprise (from the blind viewers' "how surprised", 0-10), fairness (clues the viewer can find on a rewatch),
   shareability (a roast or a line people send to a friend), hook strength. Pick one and keep one runner-up.
6. Show the user: the winning script in full, one line on why it surprises, the blind viewers' guesses (so the user sees what it beat),
   the runner-up's logline. Wait for approval before recording.
7. Save the round in `scripts/ours/epNN_doctor.md` (candidates, guesses, holes, scores) so later episodes learn from it.

## Rules the designer must follow (from the user)
- **The designer may change as much as it wants in the story** (the user, 2026-12-03): plot, characters, jokes, ending, even the
  details of the rule. Reusing existing sets and cast is a bonus, never a reason to keep a weaker twist.
- About 1 minute for now (190-240 words at Puck 1.07, 3.2 words/s). The user allows 1-2 min.
- Roast-style "this is so you" jokes, borderline disrespectful but never slurs or crude; one called back at the end.
- The "In this town, ..." hook; the "except me" format is optional.
- The protagonist acts in the climax; the ending resolves; never a threat to the viewer.
- The twist is a **reveal that changes what earlier scenes meant** (not a new power or rule invented at the end), and the reveal line
  is at most 8 words. The clues must be on screen or in the narration before it, but each clue must have an innocent first reading.
- Every example and joke obeys the rule (who else is there, and what does the rule do to them at that moment?).
