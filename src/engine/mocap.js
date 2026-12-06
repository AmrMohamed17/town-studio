// Motion-capture poses for the blocky rig (clips baked by tools/mocap/bake.mjs, Quaternius CC0).
// pose(clip, t, o) -> frame for state.mo; o.loop (default true), o.lib. blend(a, b, w) mixes two frames.
// Clips (quaternius_men): Idle Walk Run Standing Sitting Clapping Punch SwordSlash Jump RunningJump Roll Death.
import MEN from './mocap/quaternius_men.js';
const KEYS = ['h', 'hr', 's', 'n', 'aL', 'aR', 'lL', 'lR'];
const mix = (a, b, w) => { const o = {}; for (const k of KEYS) o[k] = a[k].map((v, i) => v + (b[k][i] - v) * w); return o; };
export function pose(clip, t, o = {}) {
  const C = (o.lib || MEN).clips[clip]; if (!C) throw new Error('no clip ' + clip); const F = C.f, n = F.length, fps = (o.lib || MEN).fps;
  let x = t * fps; if (o.loop === false) x = Math.max(0, Math.min(n - 1, x)); else x = ((x % n) + n) % n;
  const i = Math.floor(x), j = o.loop === false ? Math.min(n - 1, i + 1) : (i + 1) % n; return mix(F[i], F[j], x - i);
}
export const blend = (a, b, w) => (w <= 0 ? a : w >= 1 ? b : mix(a, b, w));
export const clipDur = (clip, lib = MEN) => lib.clips[clip].dur;
