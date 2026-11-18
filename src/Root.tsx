import React from 'react';
import { Composition } from 'remotion';
import { Film } from './Film';
import TL from './timeline.json';
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} width={1080} height={1920} fps={30} durationInFrames={Math.ceil((TL as any).duration * 30)} />
    <Composition id="FilmSmall" component={Film} width={540} height={960} fps={30} durationInFrames={Math.ceil((TL as any).duration * 30)} />
  </>
);
