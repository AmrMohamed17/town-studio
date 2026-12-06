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

// Look 2 captions (episode 3 on, after reference reel r13): UPPERCASE, 2-3 words at a time, the key word in yellow.
// A chunk ends at punctuation or after 3 words; the yellow word is the chunk's last word that is not a filler word.
if (typeof document !== 'undefined' && !(window as any).__poppins9) { (window as any).__poppins9 = 1; const h = delayRender('font9'); const ff = new FontFace('PoppinsBlack', `url(${staticFile('poppins-900.woff2')})`, { weight: '900' }); ff.load().then(() => { (document as any).fonts.add(ff); continueRender(h); }).catch(() => continueRender(h)); }
const FILLER = new Set('a an the and or but so of to in on at by for with as is was are were be been it its it\'s i i\'m me my we our you your he his she her they them their this that these those just not no do did don\'t didn\'t has have had will would can could from up out than then when what who why how all one'.split(' '));
const chunkWords = (words: [string, number, number][]) => {
  const out: { w: [string, number, number][]; key: number }[] = []; let cur: [string, number, number][] = [];
  const flush = () => { if (!cur.length) return; let key = -1; for (let i = cur.length - 1; i >= 0; i--) { const k = cur[i][0].toLowerCase().replace(/[^a-z0-9']/g, ''); if (k && !FILLER.has(k)) { key = i; break; } } out.push({ w: cur, key }); cur = []; };
  for (const w of words) { cur.push(w); if (/[.,!?;:]$/.test(w[0]) || cur.length >= 3) flush(); }
  flush(); return out;
};
const Caption2: React.FC<{ words: [string, number, number][] }> = ({ words }) => {
  const frame = useCurrentFrame(); const { fps, width } = useVideoConfig(); const t = frame / fps;
  const chunks = React.useMemo(() => chunkWords(words), [words]);
  let ci = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].w[0][1] - .05) ci = i;
  if (ci < 0) return null; const c = chunks[ci], next = chunks[ci + 1];
  const end = Math.min(c.w[c.w.length - 1][2] + .4, next ? next.w[0][1] - .05 : c.w[c.w.length - 1][2] + .6); if (t > end) return null;
  const age = (t - (c.w[0][1] - .05)) * fps; const scale = interpolate(age, [0, 2, 4], [.85, 1.06, 1], { extrapolateRight: 'clamp' }); const s = width / 1080;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: '58%', width: '86%', textAlign: 'center', fontFamily: 'PoppinsBlack', fontWeight: 900, fontSize: 78 * s, lineHeight: 1.05, letterSpacing: 1 * s, transform: `scale(${scale})`, WebkitTextStroke: `${12 * s}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${5 * s}px ${10 * s}px rgba(0,0,0,.5)` }}>
        {c.w.map((w, i) => <span key={i} style={{ color: i === c.key ? '#ffd84a' : '#ffffff' }}>{w[0].replace(/[.,!?;"…]|:(?=\s|$)/g, '').toUpperCase()}{i < c.w.length - 1 ? ' ' : ''}</span>)}
      </div>
    </AbsoluteFill>
  );
};

// One-word captions (episode 5 v2, after reference reel r14): each word as spoken (case kept), white, a thin black outline,
// centred low. A word shorter than .13 s joins the next one so nothing flashes for a frame or two ("Uncle Ray", "Still single").
const groupWords = (words: [string, number, number][]) => {
  const out: [string, number, number][] = [];
  for (let i = 0; i < words.length; i++) { const w = words[i], n = words[i + 1];
    if (n && n[1] - w[1] < .13) { out.push([w[0].replace(/[.,!?;:"…]+$/, '') + ' ' + n[0], w[1], n[2]]); i++; } else out.push(w); }
  return out;
};
const Caption3: React.FC<{ words: [string, number, number][] }> = ({ words }) => {
  const frame = useCurrentFrame(); const { fps, width } = useVideoConfig(); const t = frame / fps;
  const G = React.useMemo(() => groupWords(words), [words]);
  let i = -1; for (let j = 0; j < G.length; j++) if (t >= G[j][1] - .03) i = j;
  if (i < 0) return null; const c = G[i], n = G[i + 1];
  const end = Math.min(c[2] + .3, n ? n[1] - .03 : c[2] + .5); if (t > end) return null;
  const age = (t - (c[1] - .03)) * fps; const scale = interpolate(age, [0, 2, 4], [.88, 1.06, 1], { extrapolateRight: 'clamp' }); const s = width / 1080;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: '68.5%', width: '90%', textAlign: 'center', fontFamily, fontWeight: 800, fontSize: 82 * s, lineHeight: 1, color: '#fff', transform: `scale(${scale})`, WebkitTextStroke: `${9 * s}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${4 * s}px ${8 * s}px rgba(0,0,0,.45)` }}>{c[0].replace(/[.,!?;"…]|:(?=\s|$)/g, '')}</div>
    </AbsoluteFill>
  );
};

// ===== THE HOUSE CAPTION STYLE (the user chose it 2026-12-06; brand/CAPTIONS.md): "Toy Block" =====
// Lilita One (SIL OFL, public/fonts/lilita-one-400.woff2), ALL CAPITALS, white with a thick dark outline and a solid 3D bottom
// edge like a toy brick; numbers and the episode's key words in yellow. One word (or a short pair) at a time, centred at 68.5%.
export const BLOCK = { font: 'LilitaBlock', size: 104, stroke: 14, edge: 7, edgeStep: 3.3, ink: '#111', fill: '#fff', key: '#ffd23a', top: '68.5%', maxChars: 13 };
if (typeof document !== 'undefined' && !(window as any).__lilita) { (window as any).__lilita = 1; const h = delayRender('font-lilita'); const ff = new FontFace(BLOCK.font, `url(${staticFile('fonts/lilita-one-400.woff2')})`); ff.load().then(() => { (document as any).fonts.add(ff); continueRender(h); }).catch(() => continueRender(h)); }
const CaptionBlock: React.FC<{ words: [string, number, number][]; keywords: Record<string, string> }> = ({ words, keywords }) => {
  const frame = useCurrentFrame(); const { fps, width } = useVideoConfig(); const t = frame / fps;
  const G = React.useMemo(() => groupWords(words), [words]);
  let i = -1; for (let j = 0; j < G.length; j++) if (t >= G[j][1] - .03) i = j;
  if (i < 0) return null; const c = G[i], n = G[i + 1];
  const end = Math.min(c[2] + .3, n ? n[1] - .03 : c[2] + .5); if (t > end) return null;
  const age = (t - (c[1] - .03)) * fps; const scale = interpolate(age, [0, 2, 4], [.85, 1.08, 1], { extrapolateRight: 'clamp' }); const s = width / 1080;
  const raw = c[0].replace(/[.,!?;"…]|:(?=\s|$)/g, ''); const isKey = raw.split(' ').some(w => { const k = w.toLowerCase().replace(/'s$/, ''); return !!keywords[k] || NUM.test(k); });
  const size = BLOCK.size * Math.min(1, BLOCK.maxChars / Math.max(1, raw.length));
  const edge = Array.from({ length: BLOCK.edge }, (_, k) => `0 ${(k + 1) * BLOCK.edgeStep * s}px 0 ${BLOCK.ink}`).join(',');
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: BLOCK.top, width: '92%', textAlign: 'center', fontFamily: BLOCK.font, fontSize: size * s, lineHeight: 1, letterSpacing: 1 * s, color: isKey ? BLOCK.key : BLOCK.fill, transform: `scale(${scale})`, WebkitTextStroke: `${BLOCK.stroke * s}px ${BLOCK.ink}`, paintOrder: 'stroke fill', textShadow: `${edge},0 ${(BLOCK.edge * BLOCK.edgeStep + 6) * s}px ${10 * s}px rgba(0,0,0,.4)` }}>{raw.toUpperCase()}</div>
    </AbsoluteFill>
  );
};

export const makeEpisode = (createFilm: any, TL: any, keywords: Record<string, string> = {}, opts: { ep1Captions?: boolean; look2Captions?: boolean; wordCaptions?: boolean; blockCaptions?: boolean } = {}) => {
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
        {props.noCaptions ? null : opts.blockCaptions ? <CaptionBlock words={WORDS} keywords={keywords} /> : opts.wordCaptions ? <Caption3 words={WORDS} /> : opts.look2Captions ? <Caption2 words={WORDS} /> : <Caption words={WORDS} keywords={keywords} ep1={opts.ep1Captions} />}
        {props.audio ? <Audio src={staticFile(props.audio)} /> : null}
      </AbsoluteFill>
    );
  };
  return Comp;
};
