// Motion-capture poses for the blocky rig (clips baked by tools/mocap/bake.mjs, Quaternius CC0).
// pose(clip, t, o) -> frame for state.mo; o.loop (default true), o.lib. blend(a, b, w) mixes two frames.
// Clips are looked up by name in three CC0 Quaternius libraries (tools/mocap/bake.mjs):
//  men (Animated Men pack): Idle Walk Run Standing Sitting Clapping Punch SwordSlash Jump RunningJump Roll Death
//  ual1 (Universal Animation Library): Idle_Loop Idle_Talking_Loop Walk_Loop Walk_Formal_Loop Jog_Fwd_Loop Sprint_Loop Crouch_Idle_Loop
//    Crouch_Fwd_Loop Dance_Loop Death01 Driving_Loop Fixing_Kneeling Hit_Chest Hit_Head Interact Jump_Start/Loop/Land PickUp_Table Push_Loop
//    Punch_Jab Punch_Cross Roll Sitting_Enter/Idle_Loop/Talking_Loop/Exit Swim_Fwd_Loop Sword_* Pistol_* Spell_* ...
//  ual2 (Universal Animation Library 2): Idle_FoldArms_Loop Idle_No_Loop Idle_TalkingPhone_Loop Idle_Rail_Call Yes Consume Chest_Open
//    LayToIdle Hit_Knockback Slide_Start/Loop/Exit NinjaJump_* OverhandThrow Walk_Carry_Loop Zombie_* Farm_* TreeChopping_Loop ...
import MEN from './mocap/quaternius_men.js';
import UAL1 from './mocap/ual1.js';
import UAL2 from './mocap/ual2.js';
const LIBS = [MEN, UAL1, UAL2];
const libOf = (clip) => LIBS.find(L => L.clips[clip]);
export const clipNames = () => LIBS.flatMap(L => Object.keys(L.clips));
const KEYS = ['h', 'hr', 's', 'n', 'aL', 'aR', 'lL', 'lR'];
const mix = (a, b, w) => { const o = {}; for (const k of KEYS) o[k] = a[k].map((v, i) => v + (b[k][i] - v) * w); return o; };
export function pose(clip, t, o = {}) {
  const L = o.lib || libOf(clip); const C = L && L.clips[clip]; if (!C) throw new Error('no clip ' + clip); const F = C.f, n = F.length, fps = L.fps;
  let x = t * fps; if (o.loop === false) x = Math.max(0, Math.min(n - 1, x)); else x = ((x % n) + n) % n;
  const i = Math.floor(x), j = o.loop === false ? Math.min(n - 1, i + 1) : (i + 1) % n; return mix(F[i], F[j], x - i);
}
export const blend = (a, b, w) => (w <= 0 ? a : w >= 1 ? b : mix(a, b, w));
export const clipDur = (clip) => libOf(clip).clips[clip].dur;
