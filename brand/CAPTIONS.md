# House caption style: "Toy Block" (chosen by the user, 2026-12-06)

Use it for every episode from episode 5 on: `makeEpisode(createFilm, TL, KEYWORDS, { blockCaptions: true })` in `src/Root.tsx`.
The code is `CaptionBlock` and the `BLOCK` constants in `src/Episode.tsx`.

| Setting | Value |
|---|---|
| Font | Lilita One (SIL Open Font License 1.1), `public/fonts/lilita-one-400.woff2`, licence `public/fonts/OFL-lilita-one.txt` |
| Case | ALL CAPITALS (one word or a short pair at a time; capitals read as one solid block) |
| Size | 104 px at 1080 wide; words over 13 characters shrink to fit |
| Fill | white `#fff`; numbers and the episode's key words yellow `#ffd23a` (about 1 word in 6-8) |
| Outline | 14 px, `#111` |
| 3D edge | 7 hard shadow layers, 3.3 px apart, straight down, `#111` (a toy-brick edge), plus a soft shadow under it |
| Position | centred, top at 68.5% of the frame height |
| Motion | pops in over 4 frames (0.85 -> 1.08 -> 1.0); words shorter than 0.13 s join the next word |

Key words: pass a per-episode dictionary (word -> any value) as the third `makeEpisode` argument; numbers are always yellow.
Pick the rule's words and the payoff words (episode 5: dies, death, zero, alive, single, sick, key, wrench, stopped, winter, crunch, pancakes).

Rejected options (sheet in the 2026-12-06 session): Poppins (the old style), Luckiest Guy (comic, tilted), Fredoka (soft round),
Titan One on a white block.
