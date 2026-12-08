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
// @ts-ignore
import { createFilm as createEp02c } from './episodes/ep02c/film.js';
import TL2c from './episodes/ep02c/timeline.json';
// @ts-ignore
import { createFilm as createEp03 } from './episodes/ep03/film.js';
import TL3 from './episodes/ep03/timeline.json';
// @ts-ignore
import { createFilm as createEp04 } from './episodes/ep04/film.js';
import TL4 from './episodes/ep04/timeline.json';
// @ts-ignore
import { createFilm as createEp05 } from './episodes/ep05/film.js';
import TL5 from './episodes/ep05/timeline.json';
// @ts-ignore
import { createFilm as createEp05v2 } from './episodes/ep05v2/film.js';
import TL5v2 from './episodes/ep05v2/timeline.json';
import TL5x from './episodes/ep05x/timeline.json';
// @ts-ignore
import { createFilm as createEp05x } from './episodes/ep05x/film.js';
import TL6 from './episodes/ep06/timeline.json';
// @ts-ignore
import { createFilm as createEp06 } from './episodes/ep06/film.js';
import TL7raw from './episodes/ep07/timeline.json';
import { createFilm as createEp07 } from './episodes/ep07/film.js';

// Current episode: "Film" / "FilmSmall". Older episodes stay renderable under their own ids.
const KEYWORDS02: Record<string, string> = { sorry: '#ffd23a', sorries: '#ffd23a', milo: '#7fdcff', pocket: '#7fdcff' };
const Ep02v1 = makeEpisode(createEp02, TL2, KEYWORDS02);  // first ep02 build (rejected by the user, kept for reference)
const Ep02b = makeEpisode(createEp02b, TL2b, {}, { ep1Captions: true });  // second build (ElevenLabs voice, macro framing; rejected)
const Ep02 = makeEpisode(createEp02c, TL2c, {}, { ep1Captions: true });
const Ep03 = makeEpisode(createEp03, TL3, {}, { look2Captions: true });
const Ep04 = makeEpisode(createEp04, TL4, {}, { look2Captions: true });  // episode 4, The Mirror
const Ep05 = makeEpisode(createEp05, TL5, {}, { look2Captions: true });  // episode 5 version 1 (Puck voice, episode 1 grammar)
const Ep05v2 = makeEpisode(createEp05v2, TL5v2, {}, { wordCaptions: true });  // episode 5 version 2 (Orus voice, reel r14 grammar)
// key words in yellow (numbers are always yellow): about one word in seven
const K5: Record<string, string> = { dies: 'k', death: 'k', zero: 'k', crunch: 'k', alive: 'k', single: 'k', sick: 'k', key: 'k', wrench: 'k', stopped: 'k', winter: 'k', pancakes: 'k' };
const Ep05x = makeEpisode(createEp05x, TL5x, K5, { blockCaptions: true });  // episode 5, final: viral pacing, Toy Block captions, restaged with motion capture (current; mix public/ep05x_mix.wav)
const K6: Record<string, string> = { killer: 'k', genius: 'k', voice: 'k', whisper: 'k', notebook: 'k', nephew: 'k', rose: 'k', brother: 'k', lying: 'k', tomorrow: 'k', tonight: 'k', early: 'k', late: 'k', money: 'k' };
const Ep06 = makeEpisode(createEp06, TL6, K6, { blockCaptions: true });  // episode 6, The Silent Call (the first mystery puzzle; mix public/ep06_mix.wav)

// episode 7: the 5-second countdown shows as caption numbers 5..1 (appended to the challenge beat's words; beat indices unchanged)
const TL7 = { ...TL7raw, beats: TL7raw.beats.map((b: any, i: number) => (i === 20 ? { ...b, words: [...b.words, ...[3, 2, 1].map((n, j) => [String(n), b.words[b.words.length - 1][2] + .15 + j * .8, b.words[b.words.length - 1][2] + .85 + j * .8])] } : b)) };
const K7: Record<string, string> = { locked: 'k', murdered: 'k', hundred: 'k', burglar: 'k', jewels: 'k', sheets: 'k', pills: 'k', midnight: 'k', shout: 'k', screaming: 'k', help: 'k', kicked: 'k', gone: 'k', needle: 'k', bleeding: 'k', nephew: 'k', maid: 'k', doctor: 'k', money: 'k', key: 'k', needles: 'k', asleep: 'k', scream: 'k', mine: 'k', nothing: 'k', everything: 'k', butler: 'k' };
const Ep07 = makeEpisode(createEp07, TL7 as any, K7, { blockCaptions: true });  // episode 7, The Locked Door (mix public/ep07_mix.wav)
const d = (tl: any) => Math.ceil(tl.duration * 30);
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Ep05x} width={1080} height={1920} fps={30} durationInFrames={d(TL5x)} defaultProps={{ audio: 'ep05x_mix.wav' }} />
    <Composition id="FilmSmall" component={Ep05x} width={540} height={960} fps={30} durationInFrames={d(TL5x)} defaultProps={{ audio: 'ep05x_mix.wav' }} />
    <Composition id="Ep06" component={Ep06} width={1080} height={1920} fps={30} durationInFrames={d(TL6)} defaultProps={{ audio: 'ep06_mix.wav' }} />
    <Composition id="Ep06Small" component={Ep06} width={540} height={960} fps={30} durationInFrames={d(TL6)} defaultProps={{ audio: 'ep06_mix.wav' }} />
    <Composition id="Ep07" component={Ep07} width={1080} height={1920} fps={30} durationInFrames={d(TL7)} defaultProps={{ audio: 'ep07_mix.wav' }} />
    <Composition id="Ep07Small" component={Ep07} width={540} height={960} fps={30} durationInFrames={d(TL7)} defaultProps={{ audio: 'ep07_mix.wav' }} />
    <Composition id="Ep05xSmall" component={Ep05x} width={540} height={960} fps={30} durationInFrames={d(TL5x)} />
    <Composition id="Ep05v2Small" component={Ep05v2} width={540} height={960} fps={30} durationInFrames={d(TL5v2)} />
    <Composition id="Ep05v1Small" component={Ep05} width={540} height={960} fps={30} durationInFrames={d(TL5)} />
    <Composition id="Ep04" component={Ep04} width={1080} height={1920} fps={30} durationInFrames={d(TL4)} />
    <Composition id="Ep04Small" component={Ep04} width={540} height={960} fps={30} durationInFrames={d(TL4)} />
    <Composition id="Ep03" component={Ep03} width={1080} height={1920} fps={30} durationInFrames={d(TL3)} />
    <Composition id="Ep03Small" component={Ep03} width={540} height={960} fps={30} durationInFrames={d(TL3)} />
    <Composition id="Ep02" component={Ep02} width={1080} height={1920} fps={30} durationInFrames={d(TL2c)} />
    <Composition id="Ep02Small" component={Ep02} width={540} height={960} fps={30} durationInFrames={d(TL2c)} />
    <Composition id="Ep02bSmall" component={Ep02b} width={540} height={960} fps={30} durationInFrames={d(TL2b)} />
    <Composition id="Ep02v1Small" component={Ep02v1} width={540} height={960} fps={30} durationInFrames={d(TL2)} />
    <Composition id="Ep01" component={Ep01Film} width={1080} height={1920} fps={30} durationInFrames={d(TL1)} />
    <Composition id="Ep01Small" component={Ep01Film} width={540} height={960} fps={30} durationInFrames={d(TL1)} />
  </>
);
