// 2D overlays drawn over the 3D canvas. Driven by the episode's `overlays` list and the per-frame anchors
// (normalized screen positions of each visible character's head top) returned by film.render().
// Types: bubble {t0,t1,text,who|pos,side} | pop {t,text,who|pos,color,dur} | timer {t0,t1,label,keys:[[T,secs]]}
//        counter {t0,t1,label,keys:[[T,value]]} | tag {t0,t1,who,text:(T)=>string,color} | title {t0,t1,text,sub}
import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';

const FONT = 'PoppinsLocal';
const keyAt = (keys: [number, number][], T: number) => { if (T <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (T < keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return va + (vb - va) * (T - a) / (b - a); } return keys[keys.length - 1][1]; };
const pop = (age: number) => interpolate(age, [0, .08, .16], [0.4, 1.12, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const Overlays: React.FC<{ list: any[]; T: number; anchors: Record<string, number[]>; width: number; height: number }> = ({ list, T, anchors, width, height }) => {
  const s = width / 1080; const out: React.ReactNode[] = [];
  // layout: the top band belongs to the AIR timer (and the counter under it); bubbles and tags stay below it and inside the frame
  const timerOn = list.some(o => o.type === 'timer' && T >= o.t0 && T < o.t1);
  const counterOn = list.some(o => o.type === 'counter' && T >= o.t0 && T < o.t1);
  const reserve = counterOn ? (timerOn ? .22 : .135) : timerOn ? .135 : .035;
  const fit = (cx: number, bottom: number, w: number, h: number): [number, number] => {
    const x = Math.min(width * .95 - w / 2, Math.max(width * .05 + w / 2, cx * width));
    const b = Math.min(height * .62, Math.max(reserve * height + h * 1.15, bottom * height));  // 15% margin for the pop-in overshoot
    return [x / width, b / height]; };
  const where = (o: any): [number, number] | null => { if (o.pos) return o.pos; const a = anchors[o.who]; if (!a || !a[2]) return o.fallback || null; return [a[0], a[1]]; };
  list.forEach((o, i) => {
    if (o.type === 'bubble' && T >= o.t0 && T < o.t1) {
      const p = where(o); if (!p) return; const age = T - o.t0, out_ = o.t1 - T; const sc = pop(age) * (out_ < .08 ? out_ / .08 : 1);
      const side = o.side || (p[0] > .5 ? 'left' : 'right'); const fs = Math.max(o.size || 50, 54) * s; const lines = String(o.text).split('\n');
      const cpl = Math.max(4, Math.floor((600 * s - 70 * s) / (fs * .6))); const nl = lines.reduce((n: number, l: string) => n + Math.max(1, Math.ceil(l.length / cpl)), 0);  // wrapped line count
      const bw = Math.min(600 * s, Math.max(...lines.map((l: string) => l.length)) * fs * .6 + 70 * s), bh = nl * fs * 1.12 + 60 * s;
      const [bx, by] = fit(p[0] + (side === 'left' ? -.08 : .08), p[1] - (o.lift ?? .07), bw, bh);
      out.push(<div key={i} style={{ position: 'absolute', left: `${bx * 100}%`, top: `${by * 100}%`, transform: `translate(-50%,-100%) scale(${sc})`, transformOrigin: side === 'left' ? '80% 120%' : '20% 120%', maxWidth: 600 * s }}>
        <div style={{ background: '#fff', border: `${6 * s}px solid #111`, borderRadius: 38 * s, padding: `${16 * s}px ${30 * s}px`, fontFamily: FONT, fontWeight: 800, fontSize: fs, color: o.color || '#111', lineHeight: 1.12, textAlign: 'center', boxShadow: `0 ${8 * s}px 0 rgba(0,0,0,.25)`, whiteSpace: 'pre-wrap' }}>{o.text}</div>
        <div style={{ position: 'absolute', [side === 'left' ? 'right' : 'left']: 48 * s, bottom: -30 * s, width: 0, height: 0, borderLeft: `${22 * s}px solid transparent`, borderRight: `${22 * s}px solid transparent`, borderTop: `${36 * s}px solid #111` } as any} />
        <div style={{ position: 'absolute', [side === 'left' ? 'right' : 'left']: 56 * s, bottom: -20 * s, width: 0, height: 0, borderLeft: `${14 * s}px solid transparent`, borderRight: `${14 * s}px solid transparent`, borderTop: `${24 * s}px solid #fff` } as any} />
      </div>);
    }
    if (o.type === 'pop' && T >= o.t && T < o.t + (o.dur || .9)) {
      const p = where(o); if (!p) return; const age = T - o.t, d = o.dur || .9; const y = p[1] - .03 - age * .06; const op = age > d * .65 ? 1 - (age - d * .65) / (d * .35) : 1;
      out.push(<div key={i} style={{ position: 'absolute', left: `${(p[0] + (o.dx || 0)) * 100}%`, top: `${y * 100}%`, transform: `translate(-50%,-50%) scale(${pop(age) * (o.scale || 1)}) rotate(${o.rot ?? -6}deg)`, opacity: op, fontFamily: FONT, fontWeight: 800, fontSize: (o.size || 64) * s, color: o.color || '#ffd23a', WebkitTextStroke: `${10 * s}px #111`, paintOrder: 'stroke fill', whiteSpace: 'nowrap' }}>{o.text}</div>);
    }
    if ((o.type === 'timer' || o.type === 'counter') && T >= o.t0 && T < o.t1) {
      const v = keyAt(o.keys, T); const txt = o.type === 'timer' ? `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(Math.floor(v % 60)).padStart(2, '0')}` : String(Math.round(v));
      const urgent = o.type === 'timer' && v <= (o.urgent ?? 300); const pulse = urgent ? 1 + Math.max(0, Math.sin(T * 9)) * .05 : 1; const age = T - o.t0;
      out.push(<div key={i} style={{ position: 'absolute', left: '50%', top: `${(o.y ?? .085) * 100}%`, transform: `translate(-50%,-50%) scale(${pop(age) * pulse})`, display: 'flex', alignItems: 'center', gap: 18 * s, background: urgent ? '#c8202a' : 'rgba(10,14,24,.82)', border: `${5 * s}px solid ${urgent ? '#ffd0c8' : '#ffd23a'}`, borderRadius: 26 * s, padding: `${10 * s}px ${30 * s}px`, fontFamily: FONT, fontWeight: 800, color: '#fff' }}>
        <span style={{ fontSize: 34 * s, letterSpacing: 2 * s, color: urgent ? '#ffe0da' : '#ffd23a' }}>{o.label}</span><span style={{ fontSize: 66 * s, fontVariantNumeric: 'tabular-nums' }}>{txt}</span></div>);
    }
    if (o.type === 'tag' && T >= o.t0 && T < o.t1) {
      const p = where(o); if (!p) return; const age = T - o.t0; const txt = typeof o.text === 'function' ? o.text(T) : o.text; const fs = (o.size || 38) * s;
      const [tx, ty] = fit(p[0], p[1] - (o.lift ?? .025), String(txt).length * fs * .62 + 40 * s, fs * 1.3 + 10 * s);
      out.push(<div key={i} style={{ position: 'absolute', left: `${tx * 100}%`, top: `${ty * 100}%`, transform: `translate(-50%,-100%) scale(${pop(age)})`, background: o.color || '#ffd23a', border: `${4 * s}px solid #111`, borderRadius: 16 * s, padding: `${4 * s}px ${16 * s}px`, fontFamily: FONT, fontWeight: 800, fontSize: (o.size || 38) * s, color: '#111', whiteSpace: 'nowrap' }}>{typeof o.text === 'function' ? o.text(T) : o.text}</div>);
    }
    if (o.type === 'title' && T >= o.t0 && T < o.t1) {
      const age = T - o.t0, rem = o.t1 - T; const op = Math.min(1, rem / .12);
      out.push(<AbsoluteFill key={i} style={{ justifyContent: 'center', alignItems: 'center', opacity: op }}><div style={{ position: 'absolute', top: `${(o.y ?? .2) * 100}%`, textAlign: 'center', transform: `scale(${pop(age)}) rotate(-3deg)` }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: (o.size || 120) * s, color: o.color || '#ffd23a', WebkitTextStroke: `${14 * s}px #111`, paintOrder: 'stroke fill', lineHeight: 1 }}>{o.text}</div>
        {o.sub ? <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 52 * s, color: '#fff', WebkitTextStroke: `${9 * s}px #111`, paintOrder: 'stroke fill', marginTop: 10 * s }}>{o.sub}</div> : null}</div></AbsoluteFill>);
    }
  });
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{out}</AbsoluteFill>;
};
