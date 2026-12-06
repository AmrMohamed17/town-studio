// Particles: confetti, rain, dust, sparkle, puff. One Points system per type; positions are a pure function of time.
// makeParticles(type, n) -> { points, update(T, { center:[x,y,z], size (area width), scale (particle size), opacity, t0 }) }
import * as THREE from 'three';

let dotTex = null, streakTex = null, squareTex = null;
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); return t; };
const dot = () => dotTex || (dotTex = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }));
const streak = () => streakTex || (streakTex = tex(64, 64, (g) => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(29, 0, 6, 64); }));
const square = () => squareTex || (squareTex = tex(32, 32, (g) => { g.fillStyle = '#fff'; g.fillRect(6, 10, 20, 12); }));
const CONF = ['#ff4d6d', '#ffd23a', '#3fb8ff', '#7ae06a', '#b06aff', '#ff8a3a', '#ffffff'];

export function makeParticles(type, n = 400) {
  const pos = new Float32Array(n * 3), colA = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) { const r = (k) => ((Math.sin(i * 91.7 + k * 13.1) * 43758.5453) % 1 + 1) % 1; base.push([r(1), r(2), r(3), r(4)]);
    const c = new THREE.Color(type === 'confetti' ? CONF[i % CONF.length] : type === 'rain' ? '#cfe4ff' : type === 'sparkle' ? '#fff3c0' : type === 'puff' ? '#ffffff' : type === 'burst' ? ['#ffd27a', '#ff9a3a', '#fff3c0'][i % 3] : '#fff1c8'); colA.set([c.r, c.g, c.b], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(colA, 3));
  const m = new THREE.PointsMaterial({ map: type === 'rain' ? streak() : type === 'confetti' ? square() : dot(), vertexColors: true, size: .05, transparent: true, opacity: .8, depthWrite: false,
    blending: type === 'confetti' || type === 'puff' ? THREE.NormalBlending : THREE.AdditiveBlending, sizeAttenuation: true, alphaTest: type === 'confetti' ? .5 : 0 });
  const points = new THREE.Points(geo, m); points.frustumCulled = false;
  const update = (T, o = {}) => {
    const [cx, cy, cz] = o.center || [0, 0, 0], S = o.size || 6, Hh = o.height || S;
    points.visible = o.visible !== false; m.size = (o.scale || 1) * (type === 'rain' ? .12 : type === 'confetti' ? .07 : type === 'puff' ? .25 : type === 'burst' ? .06 : .05); m.opacity = o.opacity ?? .85;
    const t = T - (o.t0 || 0);
    for (let i = 0; i < n; i++) { const [a, b, c, d] = base[i]; let x, y, z;
      if (type === 'confetti') { const fall = (t * (.35 + d * .3) + b) % 1; x = (a - .5) * S + Math.sin(t * 2 + i) * S * .03; y = Hh * (1 - fall); z = (c - .5) * S + Math.cos(t * 1.7 + i) * S * .03; }
      else if (type === 'rain') { const fall = (t * (1.6 + d * .6) + b) % 1; x = (a - .5) * S; y = Hh * (1 - fall); z = (c - .5) * S; }
      else if (type === 'sparkle') { x = (a - .5) * S; y = b * Hh; z = (c - .5) * S; }
      else if (type === 'puff') { const k = Math.min(1, Math.max(0, t) / .6); const R = S * (.2 + k * .8) * (.5 + d * .5); x = Math.cos(a * 6.28) * Math.sin(b * 3.14) * R; y = Hh * .5 + Math.cos(b * 3.14) * R * .7 + k * Hh * .3; z = Math.sin(a * 6.28) * Math.sin(b * 3.14) * R; m.opacity = (o.opacity ?? .9) * (1 - k); }
      // burst (sparks, debris): flies out from the centre at t0 with gravity, fades over o.life seconds; o.dir [x,y,z] biases the spray
      else if (type === 'burst') { const tt = Math.max(0, t), dr = o.dir || [0, 0, 0], th = a * 6.283, ph = Math.acos(1 - 2 * b), v = S * (.6 + d * .9);
        x = (Math.sin(ph) * Math.cos(th) + dr[0]) * v * tt; y = (Math.abs(Math.cos(ph)) * .8 + dr[1]) * v * tt - 4.9 * (o.grav ?? .6) * tt * tt; z = (Math.sin(ph) * Math.sin(th) + dr[2]) * v * tt;
        m.opacity = (o.opacity ?? 1) * Math.max(0, 1 - tt / (o.life || .7)); points.visible = points.visible && t >= 0 && tt < (o.life || .7); }
      else { x = (a - .5) * S + Math.sin(t * .35 + i) * S * .04; y = ((b + t * .02 * (d + .5)) % 1) * Hh; z = (c - .5) * S + Math.cos(t * .3 + i * .7) * S * .04; }
      pos[i * 3] = cx + x; pos[i * 3 + 1] = cy + y; pos[i * 3 + 2] = cz + z; }
    if (type === 'sparkle') m.opacity = (o.opacity ?? .9) * (.6 + .4 * Math.sin(t * 9));
    geo.attributes.position.needsUpdate = true;
  };
  return { points, update };
}
