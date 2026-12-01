// Generic episode composition (episode 2 on): 3D film canvas + overlays + captions + audio.
import React, { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, getInputProps, delayRender, continueRender } from 'remotion';
import { Overlays } from './Overlays';

const fontFamily = 'PoppinsLocal';
if (typeof document !== 'undefined' && !(window as any).__poppins) { (window as any).__poppins = 1; const h = delayRender('font'); const ff = new FontFace('PoppinsLocal', `url(${staticFile('poppins-800.woff2')})`, { weight: '800' }); ff.load().then(() => { (document as any).fonts.add(ff); continueRender(h); }).catch(() => continueRender(h)); }

const NUM = /^(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|once|twice|\d|[a-z]+-(one|two|three|four|five|six|seven|eight|nine))/i;

const Caption: React.FC<{ words: [string, number, number][]; keywords: Record<string, string>; ep1?: boolean }> = ({ words, keywords, ep1 }) => {
  const frame = useCurrentFrame(); const { fps, width } = useVideoConfig(); const t = frame / fps;
  let idx = -1; for (let i = 0; i < words.length; i++) if (t >= words[i][1] - 0.03) idx = i;
  if (idx < 0) return null; const cur = words[idx];
  const next = words[idx + 1]; const end = Math.min(cur[2] + 0.35, next ? next[1] - 0.03 : cur[2] + 0.6);
  if (t > end) return null;
  const age = (t - (cur[1] - 0.03)) * fps; const scale = interpolate(age, [0, 2, 4], [0.8, 1.1, 1], { extrapolateRight: 'clamp' });
  const raw = cur[0].replace(/[.,!?…"]/g, ''); const key = raw.toLowerCase().replace(/'s$/, ''); const txt = ep1 ? raw.toLowerCase() : raw;
  const color = ep1 ? '#fff' : keywords[key] || (NUM.test(key) ? '#ff5d5d' : '#fff');
  const s = width / 1080;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: ep1 ? '70.5%' : '66.5%', fontFamily, fontWeight: 800, fontSize: (ep1 ? 74 : 92) * s, color, transform: `scale(${scale})`, WebkitTextStroke: `${(ep1 ? 13 : 15) * s}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${6 * s}px ${12 * s}px rgba(0,0,0,.55)`, letterSpacing: 0.5 * s, lineHeight: 1 }}>{txt}</div>
    </AbsoluteFill>
  );
};

export const makeEpisode = (createFilm: any, TL: any, keywords: Record<string, string> = {}, opts: { ep1Captions?: boolean } = {}) => {
  const WORDS: [string, number, number][] = TL.beats.flatMap((b: any) => b.words);
  const Comp: React.FC = () => {
    const frame = useCurrentFrame(); const { width, height, fps } = useVideoConfig();
    const ref = useRef<HTMLCanvasElement>(null); const film = useRef<any>(null); const [res, setRes] = useState<any>({ anchors: {} });
    const props: any = getInputProps();
    useLayoutEffect(() => {
      if (!film.current && ref.current) film.current = createFilm(ref.current, TL, { width, height });
      const r = film.current?.render(frame); if (r) setRes(r);
    }, [frame, width, height]);
    return (
      <AbsoluteFill style={{ backgroundColor: '#000' }}>
        <canvas ref={ref} width={width} height={height} style={{ width: '100%', height: '100%' }} />
        {film.current ? <Overlays list={film.current.overlays || []} T={frame / fps} anchors={res.anchors || {}} width={width} height={height} /> : null}
        {props.noCaptions ? null : <Caption words={WORDS} keywords={keywords} ep1={opts.ep1Captions} />}
        {props.audio ? <Audio src={staticFile(props.audio)} /> : null}
      </AbsoluteFill>
    );
  };
  return Comp;
};
