import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, getInputProps, delayRender, continueRender } from 'remotion';
// @ts-ignore
import { createFilm } from './engine/film.js';
import TLraw from './timeline.json';
const TL: any = TLraw;
const fontFamily = 'PoppinsLocal';
if (typeof document !== 'undefined') { const h = delayRender('font'); const ff = new FontFace('PoppinsLocal', `url(${staticFile('poppins-800.woff2')})`, { weight: '800' }); ff.load().then(() => { (document as any).fonts.add(ff); continueRender(h); }).catch(() => continueRender(h)); }
const WORDS: [string, number, number][] = TL.beats.flatMap((b: any) => b.words);

const Caption: React.FC = () => {
  const frame = useCurrentFrame(); const { fps, width } = useVideoConfig(); const t = frame / fps;
  let cur: [string, number, number] | null = null; let idx = -1;
  for (let i = 0; i < WORDS.length; i++) { if (t >= WORDS[i][1] - 0.03) { cur = WORDS[i]; idx = i; } }
  if (!cur) return null;
  const next = WORDS[idx + 1]; const end = Math.min(cur[2] + 0.35, next ? next[1] - 0.03 : cur[2] + 0.6);
  if (t > end) return null;
  const age = (t - (cur[1] - 0.03)) * fps; const scale = interpolate(age, [0, 2, 4], [0.82, 1.08, 1], { extrapolateRight: 'clamp' });
  const txt = cur[0].toLowerCase().replace(/[.,!?…"]/g, '').replace(/\.\.\.$/, '');
  const s = width / 1080;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: '70.5%', fontFamily, fontWeight: 800, fontSize: 74 * s, color: '#fff', transform: `scale(${scale})`, WebkitTextStroke: `${13 * s}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${5 * s}px ${10 * s}px rgba(0,0,0,.55)`, letterSpacing: 0.5 * s, lineHeight: 1 }}>{txt}</div>
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame(); const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null); const film = useRef<any>(null);
  const props: any = getInputProps();
  useLayoutEffect(() => {
    if (!film.current && ref.current) film.current = createFilm(ref.current, TL, { width, height });
    film.current?.render(frame);
  }, [frame, width, height]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <canvas ref={ref} width={width} height={height} style={{ width: '100%', height: '100%' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,.36) 100%)', pointerEvents: 'none' }} />
      {props.noCaptions ? null : <Caption />}
      <Audio src={staticFile(props.audio || 'vo.wav')} />
    </AbsoluteFill>
  );
};
