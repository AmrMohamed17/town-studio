// "Look 2" (from episode 3 on, after the user's reference reel r13): the soft studio look of the top reels.
// - image-based light from a room environment (soft fill on every face, no black sides);
// - soft shadows (VSM, blurred) from one key light;
// - ambient occlusion (GTAO): soft contact shading where things meet (feet, hands, corners, under props);
// - depth of field (Bokeh): the subject sharp, the background gently blurred;
// - AgX tone mapping (soft, pastel highlights) and a light final grade (contrast, saturation, vignette).
// Usage: const L = makeLook2(renderer, cam, W, H, { grade }); per shot: L.setScene(scene); L.focus(distance); L.render();
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const GradeShader = {
  uniforms: { tDiffuse: { value: null }, contrast: { value: 1.08 }, saturation: { value: 1.05 }, vignette: { value: .28 }, tint: { value: new THREE.Vector3(1, 1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float contrast, saturation, vignette; uniform vec3 tint; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 x = (c.rgb - .5) * contrast + .5; float l = dot(x, vec3(.2126, .7152, .0722));
      x = mix(vec3(l), x, saturation) * tint; vec2 d = vUv - .5; x *= 1. - vignette * smoothstep(.2, .8, length(d * vec2(1., 1.35)));
      gl_FragColor = vec4(clamp(x, 0., 1.), c.a); }`,
};

export function makeLook2(renderer, cam, W, H, o = {}) {
  renderer.toneMapping = o.toneMapping ?? THREE.AgXToneMapping; renderer.toneMappingExposure = o.exposure ?? 1.15;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const pmrem = new THREE.PMREMGenerator(renderer); const env = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const composer = new EffectComposer(renderer); const rpass = new RenderPass(new THREE.Scene(), cam); composer.addPass(rpass);
  const ao = new GTAOPass(new THREE.Scene(), cam, W, H); ao.updateGtaoMaterial({ radius: .45, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 12 }); ao.blendIntensity = o.ao ?? .85; composer.addPass(ao);
  // GTAO's normal/depth pass draws sprites (glows) and see-through overlays as solid quads, which shaded a dark see-through square
  // around every glow (the clock display's halo, street lamps; found 2026-12-06). Hide them for that pass, as three already does for points and lines.
  ao._overrideVisibility = function () { const cache = this._visibilityCache; this.scene.traverse((x) => { if (x.visible && (x.isPoints || x.isLine || x.isLine2 || x.isSprite || (x.isMesh && x.material && x.material.transparent && x.material.depthWrite === false))) { x.visible = false; cache.push(x); } }); };
  const bokeh = new BokehPass(new THREE.Scene(), cam, { focus: 5, aperture: o.aperture ?? .0018, maxblur: o.maxblur ?? .006 }); composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .18, .5, 1.1); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader); composer.addPass(grade); composer.setPixelRatio(1); composer.setSize(W, H);
  const lit = new WeakSet();
  return {
    composer, ao, bokeh, bloom, grade, env,
    // prepare a scene once: soft environment light + soft shadows on its lights
    setScene(scene, envIntensity = o.envIntensity ?? .55) {
      if (!lit.has(scene)) { lit.add(scene); scene.environment = env; scene.traverse(x => { if (x.isDirectionalLight && x.castShadow) { x.shadow.radius = o.shadowRadius ?? 7; x.shadow.blurSamples = o.shadowRadius !== undefined && o.shadowRadius < 3 ? 8 : 16; x.shadow.bias = -.0006; x.shadow.normalBias = .02; x.shadow.mapSize.set(2048, 2048); } }); }
      scene.environmentIntensity = envIntensity;
      rpass.scene = scene; ao.scene = scene; bokeh.scene = scene;
    },
    focus(dist, aperture) { bokeh.uniforms.focus.value = dist; if (aperture !== undefined) bokeh.uniforms.aperture.value = aperture; },
    gradeSet(c, s, v, t = [1, 1, 1]) { grade.uniforms.contrast.value = c; grade.uniforms.saturation.value = s; grade.uniforms.vignette.value = v; grade.uniforms.tint.value.set(...t); },
    render() { composer.render(); },
  };
}
