import * as THREE from 'three';
import gsap from 'gsap';
import { SKILLS, type SectionStage } from '../data/portfolio';

export type ObservatoryStage = SectionStage;

interface EngineOptions {
  reducedMotion?: boolean;
}

interface FlightState {
  x: number;
  y: number;
  z: number;
  lx: number;
  ly: number;
  lz: number;
}

interface Target {
  position: [number, number, number];
  look: [number, number, number];
}

interface CardView {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  base: THREE.Vector3;
  baseRotZ: number;
  width: number;
  height: number;
  phase: number;
  drift: number;
  highlight: number;
  highlightTarget: number;
  key?: string;
}

const CARD_VERTEX = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CARD_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uSize;
  uniform float uRadius;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  uniform float uHighlight;
  uniform float uAccent;

  float sdRoundRect(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = sdRoundRect(p, uSize * 0.5, uRadius);

    float aa = 0.012;
    float fill = smoothstep(aa, -aa, d);
    float edge = smoothstep(-aa * 2.6, -aa, d) - fill;

    float t = clamp(vUv.y * 0.72 + vUv.x * 0.28, 0.0, 1.0);
    vec3 color = mix(uColorB, uColorA, t);

    color += vec3(0.05, 0.13, 0.22) * uHighlight;
    color += edge * (0.22 + 0.5 * uHighlight);

    float sheen = exp(-3.2 * length((vUv - vec2(0.25, 0.82)) * vec2(1.35, 1.0)));
    color += vec3(0.55, 0.72, 1.0) * sheen * (0.055 + 0.07 * uHighlight);
    color += uAccent * 0.02;

    float alpha = fill * (uOpacity + 0.22 * uHighlight) + edge * 0.4;
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(color, alpha);
  }
`;

const BACKGROUND_VERTEX = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BACKGROUND_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;

  void main() {
    vec2 uv = vUv;

    vec3 top = vec3(0.048, 0.062, 0.095);
    vec3 bottom = vec3(0.017, 0.024, 0.042);
    vec3 color = mix(bottom, top, smoothstep(0.0, 1.0, uv.y));

    float glowA = exp(-5.2 * length((uv - vec2(0.28, 0.68)) * vec2(1.35, 1.0)));
    float glowB = exp(-6.4 * length((uv - vec2(0.76, 0.30)) * vec2(1.1, 1.0)));
    float glowC = exp(-8.0 * length((uv - vec2(0.52, 0.12)) * vec2(1.6, 1.0)));

    color += vec3(0.06, 0.15, 0.29) * glowA * (0.85 + 0.15 * sin(uTime * 0.22));
    color += vec3(0.11, 0.10, 0.24) * glowB * (0.8 + 0.2 * cos(uTime * 0.18));
    color += vec3(0.02, 0.05, 0.09) * glowC;

    float vignette = smoothstep(0.95, 0.25, length((uv - 0.5) * vec2(1.1, 1.25)));
    color *= 0.45 + 0.55 * vignette;

    color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 320.0;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const PROJECT_LAYOUT: Array<{ x: number; y: number; z: number; w: number; h: number }> = [
  { x: 6.1, y: 1.9, z: 0.4, w: 3.6, h: 2.4 },
  { x: 1.2, y: -2.5, z: 1.8, w: 4.1, h: 2.7 },
  { x: 7.9, y: -1.5, z: -1.4, w: 3.3, h: 2.2 },
];

const DECOR_LAYOUT: Array<{ x: number; y: number; z: number; w: number; h: number; o: number }> = [
  { x: -7.2, y: 3.4, z: -6.4, w: 3.0, h: 2.0, o: 0.34 },
  { x: 9.4, y: 3.6, z: -7.2, w: 2.8, h: 1.9, o: 0.3 },
  { x: 3.4, y: 3.9, z: -8.6, w: 3.2, h: 2.1, o: 0.24 },
];

/* Keep the hex value as-is: the shader writes the color straight to the screen. */
function rawColor(hex: number): THREE.Color {
  return new THREE.Color(
    ((hex >> 16) & 255) / 255,
    ((hex >> 8) & 255) / 255,
    (hex & 255) / 255,
  );
}

const SKILL_COLUMNS = 7;
const SKILL_GAP_X = 2.05;
const SKILL_GAP_Y = 1.15;

export class ObservatoryEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly clock = new THREE.Clock();
  private readonly cards: CardView[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly cardGroup = new THREE.Group();
  private readonly reducedMotion: boolean;
  private readonly backgroundMaterial: THREE.ShaderMaterial;
  private readonly targets = new Map<SectionStage, Target>();

  private flight: FlightState = { x: 0, y: 0.4, z: 12, lx: 0, ly: 0.4, lz: 0 };
  private look = new THREE.Vector3(0, 0.4, 0);
  private pointer = { x: 0, y: 0 };
  private pointerTarget = { x: 0, y: 0 };
  private frame = 0;
  private disposed = false;
  private highlighted: string | null = null;

  constructor(canvas: HTMLCanvasElement, options: EngineOptions = {}) {
    this.reducedMotion = options.reducedMotion ?? false;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x05070c, 1);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);

    this.backgroundMaterial = new THREE.ShaderMaterial({
      vertexShader: BACKGROUND_VERTEX,
      fragmentShader: BACKGROUND_FRAGMENT,
      uniforms: { uTime: { value: 0 } },
      depthTest: false,
      depthWrite: false,
    });
    this.disposables.push(this.backgroundMaterial);

    const background = new THREE.Mesh(new THREE.PlaneGeometry(220, 140), this.backgroundMaterial);
    background.position.set(0, 0, -46);
    background.renderOrder = -10;
    this.scene.add(background);
    this.disposables.push(background.geometry);

    this.scene.add(this.cardGroup);
    this.buildCards();
    this.buildSkillCards();
    this.buildTargets();

    this.resize();
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });

    const hero = this.targets.get('hero');
    if (hero) {
      this.flight.x = hero.position[0];
      this.flight.y = hero.position[1];
      this.flight.z = this.reducedMotion ? hero.position[2] : 25;
      this.flight.lx = hero.look[0];
      this.flight.ly = hero.look[1];
      this.flight.lz = hero.look[2];
    }
    this.applyCamera();

    if (hero && !this.reducedMotion) {
      gsap.to(this.flight, {
        z: hero.position[2],
        duration: 2.4,
        ease: 'power3.inOut',
      });
    }

    this.animate();
  }

  /* ---------------------------------------------------------------- */
  /*  Builders                                                         */
  /* ---------------------------------------------------------------- */

  private createCard(
    width: number,
    height: number,
    colorA: number,
    colorB: number,
    opacity: number,
    radiusRatio = 0.16,
  ): CardView {
    const geometry = new THREE.PlaneGeometry(1, 1);
    const material = new THREE.ShaderMaterial({
      vertexShader: CARD_VERTEX,
      fragmentShader: CARD_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uSize: { value: new THREE.Vector2(width, height) },
        uRadius: { value: Math.min(width, height) * radiusRatio },
        uColorA: { value: rawColor(colorA) },
        uColorB: { value: rawColor(colorB) },
        uOpacity: { value: opacity },
        uHighlight: { value: 0 },
        uAccent: { value: Math.random() },
      },
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(width, height, 1);

    this.disposables.push(geometry, material);

    const view: CardView = {
      mesh,
      base: new THREE.Vector3(),
      baseRotZ: 0,
      width,
      height,
      phase: Math.random() * Math.PI * 2,
      drift: 0.35 + Math.random() * 0.4,
      highlight: 0,
      highlightTarget: 0,
    };

    this.cardGroup.add(mesh);
    this.cards.push(view);
    return view;
  }

  private buildCards(): void {
    PROJECT_LAYOUT.forEach((spot, index) => {
      const tones = [
        [0x3c5a7d, 0x0f1522],
        [0x454c74, 0x11131f],
        [0x2f5a64, 0x0e1620],
      ][index] ?? [0x34496a, 0x0f1522];

      const card = this.createCard(spot.w, spot.h, tones[0], tones[1], 0.95, 0.12);
      card.mesh.position.set(spot.x, spot.y, spot.z);
      card.mesh.rotation.set(-0.06, index === 1 ? 0 : index === 0 ? 0.12 : -0.12, index === 1 ? 0.01 : index === 0 ? 0.04 : -0.04);
      card.base.copy(card.mesh.position);
      card.baseRotZ = card.mesh.rotation.z;
    });

    DECOR_LAYOUT.forEach((spot) => {
      const card = this.createCard(spot.w, spot.h, 0x131b2a, 0x070a11, spot.o, 0.14);
      card.mesh.position.set(spot.x, spot.y, spot.z);
      card.mesh.rotation.z = (Math.random() - 0.5) * 0.14;
      card.base.copy(card.mesh.position);
      card.baseRotZ = card.mesh.rotation.z;
    });
  }

  private buildSkillCards(): void {
    SKILLS.forEach((skill, index) => {
      const column = index % SKILL_COLUMNS;
      const row = Math.floor(index / SKILL_COLUMNS);
      const offset = row % 2 === 0 ? 0 : SKILL_GAP_X * 0.5;

      const x = (column - (SKILL_COLUMNS - 1) / 2) * SKILL_GAP_X + offset;
      const y = -12.2 + row * SKILL_GAP_Y;
      const z = -2.6 - row * 0.35 + (column % 3) * 0.12;

      const bright = skill.tier === 'bright';
      const card = this.createCard(1.5, 0.8, bright ? 0x3e5a78 : 0x263443, 0x101826, bright ? 0.85 : 0.55, 0.22);
      card.mesh.position.set(x, y, z);
      card.base.copy(card.mesh.position);
      card.baseRotZ = (Math.random() - 0.5) * 0.03;
      card.key = skill.id;
      card.drift = 0.08 + Math.random() * 0.06;
    });
  }

  private buildTargets(): void {
    this.targets.set('hero', { position: [0.6, 0.4, 12.2], look: [1.2, 0.2, 0] });
    this.targets.set('about', { position: [-2.8, 1.2, 10.6], look: [-2.4, 1.6, -2] });
    this.targets.set('journey', { position: [4.2, 1.4, 11.2], look: [5.2, 1.6, -2] });
    this.targets.set('skills', { position: [0.4, -9.6, 10.2], look: [0.4, -9.7, -2] });
    this.targets.set('contact', { position: [0, 0.8, 14.2], look: [0, 0.8, 0] });

    PROJECT_LAYOUT.forEach((spot, index) => {
      const stage = `work-${index}` as SectionStage;
      this.targets.set(stage, {
        position: [spot.x - 1.1, spot.y + 0.1, spot.z + 6.2],
        look: [spot.x, spot.y, spot.z],
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /*  Public API                                                       */
  /* ---------------------------------------------------------------- */

  setStage(stage: SectionStage): void {
    const target = this.targets.get(stage);
    if (!target) return;

    gsap.to(this.flight, {
      x: target.position[0],
      y: target.position[1],
      z: target.position[2],
      lx: target.look[0],
      ly: target.look[1],
      lz: target.look[2],
      duration: this.reducedMotion ? 0.01 : 1.5,
      ease: 'power3.inOut',
      overwrite: true,
    });

    this.focusCardFor(stage);
  }

  skipIntro(): void {
    const target = this.targets.get('hero');
    if (!target) return;
    gsap.killTweensOf(this.flight);
    this.flight = {
      x: target.position[0],
      y: target.position[1],
      z: target.position[2],
      lx: target.look[0],
      ly: target.look[1],
      lz: target.look[2],
    };
    this.applyCamera();
  }

  highlightSkill(skillId: string | null): void {
    if (this.highlighted === skillId) return;
    const previous = this.highlighted;
    this.highlighted = skillId;

    for (const card of this.cards) {
      if (!card.key) continue;
      if (card.key === skillId) card.highlightTarget = 1;
      else if (card.key === previous) card.highlightTarget = 0;
      else card.highlightTarget = 0;
    }
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);

    gsap.killTweensOf(this.flight);

    for (const disposable of this.disposables) disposable.dispose();
    this.disposables.length = 0;
    this.renderer.dispose();
  }

  /* ---------------------------------------------------------------- */
  /*  Internals                                                        */
  /* ---------------------------------------------------------------- */

  private focusCardFor(stage: SectionStage): void {
    const match = /^work-(\d)$/.exec(stage);
    if (!match) return;

    const index = Number(match[1]);
    const project = this.cards[index];
    if (!project) return;

    gsap.to(project.mesh.rotation, {
      x: -0.02,
      y: 0,
      z: project.baseRotZ * 0.4,
      duration: this.reducedMotion ? 0.01 : 1.2,
      ease: 'power2.out',
      overwrite: true,
    });
  }

  private applyCamera(): void {
    this.camera.position.set(this.flight.x, this.flight.y, this.flight.z);
    this.look.set(this.flight.lx, this.flight.ly, this.flight.lz);
    this.camera.lookAt(this.look);
  }

  private onResize = (): void => {
    this.resize();
  };

  private resize(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const compact = width < 768;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.6 : 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / Math.max(1, height);
    this.camera.fov = compact ? 56 : 42;
    this.camera.updateProjectionMatrix();
  }

  private onPointerMove = (event: PointerEvent): void => {
    this.pointerTarget.x = (event.clientX / window.innerWidth - 0.5) * 2;
    this.pointerTarget.y = (event.clientY / window.innerHeight - 0.5) * 2;
  };

  private animate = (): void => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.animate);

    const elapsed = this.clock.getElapsedTime();

    this.pointer.x += (this.pointerTarget.x - this.pointer.x) * 0.045;
    this.pointer.y += (this.pointerTarget.y - this.pointer.y) * 0.045;

    if (!this.reducedMotion) {
      this.cardGroup.rotation.y = this.pointer.x * 0.035;
      this.cardGroup.rotation.x = this.pointer.y * 0.022;
    }

    this.backgroundMaterial.uniforms.uTime.value = elapsed;

    for (const card of this.cards) {
      card.highlight += (card.highlightTarget - card.highlight) * 0.12;
      card.mesh.material.uniforms.uHighlight.value = card.highlight;

      const float = this.reducedMotion ? 0 : Math.sin(elapsed * card.drift + card.phase) * 0.11;
      card.mesh.position.y = card.base.y + float;
      card.mesh.rotation.z = card.baseRotZ + (this.reducedMotion ? 0 : Math.sin(elapsed * 0.28 + card.phase) * 0.008);

      const bump = 1 + card.highlight * 0.06;
      card.mesh.scale.set(card.width * bump, card.height * bump, 1);
    }

    this.camera.position.x += (this.flight.x - this.camera.position.x) * 0.09;
    this.camera.position.y += (this.flight.y - this.camera.position.y) * 0.09;
    this.camera.position.z += (this.flight.z - this.camera.position.z) * 0.09;

    this.look.x += (this.flight.lx - this.look.x) * 0.09;
    this.look.y += (this.flight.ly - this.look.y) * 0.09;
    this.look.z += (this.flight.lz - this.look.z) * 0.09;
    this.camera.lookAt(this.look);

    this.renderer.render(this.scene, this.camera);
  };
}
