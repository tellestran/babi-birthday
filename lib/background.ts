import * as THREE from "three";

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Retro 16mm-film look: everything that moves is quantised to a low frame rate
// (12 fps gate weave, 24 fps flicker and grain) instead of animating smoothly.
const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex;
  uniform float uTime, uAspect;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    float f12 = floor(uTime * 12.0);
    float f24 = floor(uTime * 24.0);

    // film gate weave: the whole picture jitters by a pixel or two
    vec2 weave = (vec2(hash(vec2(f12, 1.0)), hash(vec2(f12, 2.0))) - 0.5) * 0.003;
    vec2 uv = vUv + weave;
    vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);

    vec3 col = texture2D(uTex, uv * vec2(uAspect / 0.8, 1.0) * 0.9).rgb;

    // aged, slightly faded & warm stock
    float lum = dot(col, vec3(0.3, 0.59, 0.11));
    col = mix(col, vec3(lum) * vec3(1.12, 1.0, 0.78), 0.22);

    // projector lamp: soft hot spot that breathes in steps + brightness flicker
    col += vec3(1.0, 0.92, 0.7) * 0.10 * exp(-pow(length(p - vec2(0.0, 0.08)) * 1.4, 2.0));
    col *= 1.0 + (hash(vec2(f24, 3.0)) - 0.5) * 0.07;

    // vertical film scratches, a different one on some frames
    float sx = hash(vec2(f12, 7.0));
    float scratch = step(0.78, hash(vec2(f12, 9.0))) * smoothstep(0.0014, 0.0, abs(uv.x - sx));
    col += vec3(1.0, 0.95, 0.8) * scratch * 0.28;

    // dust specks that pop for a single frame
    vec2 g = uv * vec2(uAspect, 1.0) * 26.0;
    vec2 cell = floor(g);
    float h = hash(cell + f12 * 1.7);
    float dust = step(0.9965, h) * smoothstep(0.32, 0.0, length(fract(g) - 0.5));
    col = mix(col, vec3(0.04, 0.05, 0.03), dust * 0.55);

    // heavy vignette + chunky grain
    col *= 1.0 - 0.55 * dot(p, p) * 0.9;
    col += (hash(uv * vec2(uAspect, 1.0) * 700.0 + f24) - 0.5) * 0.085;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createBackground(canvas: HTMLCanvasElement, textureUrl: string) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const texture = new THREE.TextureLoader().load(textureUrl);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;

  const uniforms = {
    uTex: { value: texture },
    uTime: { value: 0 },
    uAspect: { value: 1 },
  };

  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG });
  const geometry = new THREE.PlaneGeometry(2, 2);
  scene.add(new THREE.Mesh(geometry, material));

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    uniforms.uAspect.value = w / h;
  };
  resize();
  window.addEventListener("resize", resize);

  const clock = new THREE.Clock();
  let raf = 0;
  const loop = () => {
    uniforms.uTime.value = clock.getElapsedTime();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  loop();

  return {
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
    },
  };
}
