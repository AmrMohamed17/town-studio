# Reference r13: the look to match (user, 2026-12-02)

"In this town, when someone dies, they get one more visit" (Instagram DfnZXFWB0Qr, restricted audience; the user uploaded the file).
120 s, 720x1280, 30 fps. The video itself is not in the repo (another creator's content).

The user's words: "The animation is still not good enough like the top videos. In this video, hands are inside the objects,
the environment and objects should be clearer with better dimensions. Watch it frame by frame. See how people, environment,
objects are much better. Do it just like theirs."

## What the reference does (frame by frame, 1 fps)

**Characters**
- Roblox R6 proportions, like ours.
- Every block is strongly rounded: radius about 15-20% of the block.
- Sleeves end in a coloured cuff, and trousers have a coloured hem.
- Hats are chunky, with a pompom; scarves hang.
- Faces are simple drawn faces: dot eyes with a white highlight, a curved mouth, expressive brows and tears.
- Hands are blocks that rest on what they hold (a mitten wiping a cheek, hands on shoulders). They never sink in.

**Light**
- Soft, studio-like and even: no black sides, and soft contact shading where things meet (ambient occlusion).
- Soft, short shadows; mildly glowing highlights.
- Pastel colours and clean whites.
- A strong vignette.
- Gentle depth of field: the subject sharp, the background softly blurred.

**Sets and props**
- Real surfaces: patterned wallpaper with skirting boards, plank floors, snow with footprints, porches with steps, wooden railings, pine trees.
- Props are big and readable, with correct dimensions: a pancake stack with chips and butter, a mirror in a wooden frame, a wall clock, a framed rule plaque.

**Framing**
- Mostly medium and close shots at the characters' eye level: characters fill 50-90% of the frame height.
- A few high establishing shots over the rooftops, and a few low shots on the snow (footprints, reflections).
- About one cut per 2-3 words.

**Captions**
- UPPERCASE, 2-3 words at a time, the key word in yellow, heavy font with a black outline, about 60% down the frame.

## What we changed (episode 3; details in RECIPE section 3c)
- Look 2 (`src/engine/look2.js`): room-environment light, VSM soft shadows, GTAO ambient occlusion, Bokeh depth of field, Neutral tone mapping, a softer grade with a stronger vignette.
- Blocky: `BLOCKY.round = 2.6` (rounded blocks), `spec.cuff` and `spec.hem`.
- Episode 3: the town's own fill light at half (the environment light does the fill); sky gradients as a flat background; eye-level medium framing.
- Captions: `makeEpisode(..., { look2Captions: true })` in `src/Episode.tsx`.
