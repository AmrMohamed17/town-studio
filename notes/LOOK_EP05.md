# The episode 5 look (saved 2026-12-06)

The user, about the final "The Clock": "I love the details in this video, and how different colors are there."
This is the look to reuse. The code is `src/episodes/ep05x/film.js` at the commit tagged in `notes/STATUS.md`. Copy what is listed here into the next episode's `film.js`; don't rebuild it from memory.

## 1. Rooms: patterned walls, wainscot, planks, dressing (`src/engine/roomkit.js`)
Every room gets its own two-colour wallpaper, a darker wainscot below a light dado rail, and a wood or tile floor. Then add 3-6 dressing props per room.

```js
import { restyleRoom, picture, curtains, bookshelf, plant, rugs } from '../../engine/roomkit.js';
rugs(room.scene, '#ffe9a8');                    // FIRST: restyleRoom would turn rugs into plain fabric
restyleRoom(room.scene, { paper, paper2, wains, rail, floor });   // or tiles: [a, b] instead of floor
curtains(room.scene, winX, winY, wallZ, rotY);
picture(room.scene, x, y, z, rotY, w, h, seed, frameColour);    // small framed paintings, seed picks the art
bookshelf(room.scene, x, z, rotY, w, h, wood, seed);            // filled with coloured books
plant(room.scene, x, z, scale, potColour);
```

Episode 5's palettes (each room a different colour family, all warm or fresh, never grey):

| Room | paper | paper2 (pattern) | wains | rail | floor |
|---|---|---|---|---|---|
| Grandpa's room | `#e8c48c` sand | `#b46e3c` rust | `#4a6b4c` green | `#f4ead6` | planks `#9a6038` |
| Ray's bedroom (night) | `#33467c` navy | `#e8d27a` gold stars | `#26305a` | `#c9b98a` | planks `#8a5a3a` |
| Kitchen | `#e3eef2` pale blue | `#e8843a` orange | `#3f7a8a` teal | `#fff6e0` | planks `#a8703f` |
| Hospital ward | `#d6eee4` mint | `#86c2ae` | `#3a8a84` | `#ffffff` | tiles `#d8ece4` / `#b8dccd` |

Rules:
- Put pictures on a wall with nothing in front of them (episode 5's kitchen pictures floated over the counter until they moved to the side wall).
- Preview the rooms with `tools/look.cjs` before any shots (`out/ep05_rooms_preview.jpg` was the approved sheet).

## 2. Town: a dressed square, not an empty plaza
- `src/engine/townkit.js`:
  - `makeStreetRow` (rows of 3-4 floor houses in mixed colours, with shutters, window boxes and awnings, on both sides of the street);
  - `makeSky`;
  - `makeCobbles`.
- Quaternius CC0 props (`src/assets/quaternius/`), loaded with `model()`:
  - buildings;
  - cars and a taxi;
  - single and double street lights;
  - market stands;
  - crates.
- The crowd (`src/engine/crowd.js`) in mixed colours.
  - It has `see: [x, z], seeR`, which hides extras between the camera and the subject.

## 3. Cast colours
Every character gets one strong colour that reads at a glance and never repeats:
- the hero: orange hoodie `#e8843a`;
- Ray: green hoodie `#4f7a4a`;
- Grandpa: olive cardigan `#6a7a5a` with white hair and glasses;
- mum: coral `#c86a5a`;
- the doctors: white coats;
- the nurse: teal `#7fc8c8`;
- the patients: pale blue.

Cuffs and hems are a darker shade of the top. The full cast block is at the top of `ep05x/film.js`.

## 4. Light and grade
- `makeKit` look options:
  ```js
  { shadowRadius: 1.5, aperture: .0034, dofMax: 14, hemi: .36, sun: 1.3, dayLook: 'warm', nightFace: .78 }
  ```
  These give warm hard sun, a soft blurred background and dimmed faces at night.
- Grades:
  - `warm` (day);
  - `old` (the faded 1979 flashback);
  - `memory` (a warm, faded memory inside the night).
- Night scenes are dark blue, never black: keep big dark areas under half the frame.

## 5. Motion: motion capture everywhere
- `pose(clip, t)` from `src/engine/mocap.js` drives every body. The default wrapper gives:
  - `Idle` when standing;
  - `Idle_Talking_Loop` when talking;
  - `Walk_Loop` or `Run` when moving.
- Walks are phase-locked with `stroll(who, from, to, t, clip)`:
  - clip time = distance / natural speed, so feet never slide.
  - Copy `SPD`, `LEG`, `vOf` and `stroll` from the RESTAGE block of `ep05x/film.js`.
  - Natural clip speeds in leg lengths per second: Walk 2.23, Walk_Loop 1.27, Walk_Formal_Loop 1.30, Jog_Fwd_Loop 3.35, Run 3.5, Sprint_Loop 4.08.
- Camera shake and roll only on the one big hit (episode 5: the Crunch).

## 6. Cameras: checked, not guessed
- Try framings with a free camera before writing them:
  ```bash
  node tools/look.cjs '[{"t":28,"p":[x,y,z],"tg":[x,y,z],"fov":40}]'
  ```
- Before any render:
  - `node tools/clearance.cjs epNN` must say "clear" (no camera inside a wall, behind a railing or blocked by an arm);
  - `node tools/overlap.cjs epNN` must say "no overlaps".
- Check every shot at .05, .5 and .95 with `tools/sheet.cjs`.
- Lessons from episode 5:
  - A hand at a door or keyhole: shoot wide over the shoulder (the door swinging open is the image), never tight from the side.
  - Across a bed: raise the camera so it looks over the blanket.
  - A turn away from a window: back the camera off so the window shows above the head while the back is to us.

## 7. Captions and render
- Captions: the house style "Toy Block" (`brand/CAPTIONS.md`, `blockCaptions: true`, key words yellow).
- Render: one Lambda call, `--frames-per-lambda=20`. The 1080p final took 7.3 min and cost $1.55 (RECIPE 5b).
- Mix: `TP=-2.2 PRE='acompressor=...' bash audio/norm.sh` (RECIPE section 4).

## Not part of the look: the pacing
The user thinks episode 5's pacing is still not good. Fix it in the next episode; see "Pacing for episode 6" in `notes/STATUS.md`.
