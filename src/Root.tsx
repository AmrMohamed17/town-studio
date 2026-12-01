import React from 'react';
import { Composition } from 'remotion';
import { Film as Ep01Film } from './Film';
import TL1 from './timeline.json';
import { makeEpisode } from './Episode';
// @ts-ignore
import { createFilm as createEp02 } from './episodes/ep02/film.js';
import TL2 from './episodes/ep02/timeline.json';
// @ts-ignore
import { createFilm as createEp02b } from './episodes/ep02b/film.js';
import TL2b from './episodes/ep02b/timeline.json';

// Current episode: "Film" / "FilmSmall". Older episodes stay renderable under their own ids.
const KEYWORDS02: Record<string, string> = { sorry: '#ffd23a', sorries: '#ffd23a', milo: '#7fdcff', pocket: '#7fdcff' };
const Ep02v1 = makeEpisode(createEp02, TL2, KEYWORDS02);  // first ep02 build (rejected by the user, kept for reference)
const Ep02 = makeEpisode(createEp02b, TL2b, {}, { ep1Captions: true });  // ep02 rebuilt in the episode 1 style
const d = (tl: any) => Math.ceil(tl.duration * 30);
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Ep02} width={1080} height={1920} fps={30} durationInFrames={d(TL2b)} />
    <Composition id="FilmSmall" component={Ep02} width={540} height={960} fps={30} durationInFrames={d(TL2b)} />
    <Composition id="Ep02v1Small" component={Ep02v1} width={540} height={960} fps={30} durationInFrames={d(TL2)} />
    <Composition id="Ep01" component={Ep01Film} width={1080} height={1920} fps={30} durationInFrames={d(TL1)} />
    <Composition id="Ep01Small" component={Ep01Film} width={540} height={960} fps={30} durationInFrames={d(TL1)} />
  </>
);
