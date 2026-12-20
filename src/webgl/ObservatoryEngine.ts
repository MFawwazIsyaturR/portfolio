import * as THREE from 'three';
import gsap from 'gsap';
import { PROJECTS, SKILLS, type SectionStage } from '../data/portfolio';

export type ObservatoryStage = SectionStage;

interface EngineOptions {
  reducedMotion?: boolean;
  /** Screen-space rect of the Work right-column slot; planes align to it. */
  getWorkSlotRect?: () => DOMRect | null;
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

interface AmbientSpot {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  ry: number;
}

interface ProjectPlane {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  ambient: AmbientSpot;
  phase: number;
  drift: number;
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  size: THREE.Vector2;
  opacity: number;
  tilt: number;
  pitch: number;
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
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uImageAspect;

  float sdRoundRect(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  vec3 linearToSRGB(vec3 c) {
    vec3 lo = c * 12.92;
    vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
    return mix(hi, lo, step(c, vec3(0.0031308)));
  }

  /* Cover fit: crop the longer image axis, never stretch. */
  vec2 coverUv(vec2 uv, float frameAspect, float imageAspect) {
    vec2 scale = vec2(1.0);
    if (imageAspect > frameAspect) {
      scale.x = frameAspect / imageAspect;
    } else {
      scale.y = imageAspect / frameAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = sdRoundRect(p, uSize * 0.5, uRadius);

    float aa = 0.012;
    float fill = smoothstep(aa, -aa, d);
    float edge = smoothstep(-aa * 2.6, -aa, d) - fill;

    if (uHasMap > 0.5) {
      /* Project screenshots: true-to-color, full brightness, no dark overlay. */
      float frameAspect = uSize.x / max(uSize.y, 0.0001);
      vec2 uv = coverUv(vUv, frameAspect, uImageAspect);
      vec3 shot = linearToSRGB(texture2D(uMap, clamp(uv, 0.0, 1.0)).rgb);
      vec3 color = shot + edge * 0.24;
      float alpha = fill * uOpacity + edge * uOpacity * 0.35;

      if (alpha < 0.004) discard;
      gl_FragColor = vec4(color, alpha);
      return;
    }

    /* Procedural card (skill nodes). */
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

/* Ambient spots: project planes drift in the deep background of Hero / About. */
const AMBIENT_LAYOUT: AmbientSpot[] = [
  { x: 6.4, y: 1.9, z: -1.6, w: 3.6, h: 2.4, ry: 0.12 },
  { x: 2.2, y: -2.2, z: -3.2, w: 4.1, h: 2.7, ry: 0 },
  { x: 8.6, y: -1.0, z: -4.0, w: 3.3, h: 2.2, ry: -0.12 },
];

/* Camera flight targets for the Work stops. */
const WORK_TARGETS: Array<{ position: [number, number, number]; look: [number, number, number] }> = [
  { position: [5.0, 2.0, 6.6], look: [6.1, 1.9, 0.4] },
  { position: [0.1, -2.4, 8.0], look: [1.2, -2.5, 1.8] },
  { position: [6.8, -1.4, 4.8], look: [7.9, -1.5, -1.4] },
];

const WORK_TILT_Y = -0.21;
const SLOT_DISTANCE = 6;
const SLOT_RADIUS = 0.035;

const tmpForward = new THREE.Vector3();
const tmpRight = new THREE.Vector3();
const tmpUp = new THREE.Vector3();
const tmpSlotPos = new THREE.Vector3();
const tmpTargetPos = new THREE.Vector3();
const tmpEuler = new THREE.Euler();
const tmpQuat = new THREE.Quaternion();
const tmpQuatB = new THREE.Quaternion();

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
  private readonly projectPlanes: ProjectPlane[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly cardGroup = new THREE.Group();
  private readonly showcaseGroup = new THREE.Group();
  private readonly reducedMotion: boolean;
  private readonly backgroundMaterial: THREE.ShaderMaterial;
  private readonly targets = new Map<SectionStage, Target>();
  private readonly textureLoader = new THREE.TextureLoader();
  private readonly fallbackMap: THREE.DataTexture;
  private readonly getWorkSlotRect?: () => DOMRect | null;

  private flight: FlightState = { x: 0, y: 0.4, z: 12, lx: 0, ly: 0.4, lz: 0 };
  private look = new THREE.Vector3(0, 0.4, 0);
  private pointer = { x: 0, y: 0 };
  private pointerTarget = { x: 0, y: 0 };
  private frame = 0;
  private disposed = false;
  private highlighted: string | null = null;
  private stage: SectionStage = 'hero';
  private activeProject = 0;

  constructor(canvas: HTMLCanvasElement, options: EngineOptions = {}) {
    this.reducedMotion = options.reducedMotion ?? false;
    this.getWorkSlotRect = options.getWorkSlotRect;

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

    this.fallbackMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    this.fallbackMap.needsUpdate = true;
    this.disposables.push(this.fallbackMap);

    this.scene.add(this.cardGroup);
    this.scene.add(this.showcaseGroup);
    this.buildSkillCards();
    this.buildProjectPlanes();
    this.buildTargets();
    this.loadProjectImages();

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
      toneMapped: false,
      uniforms: {
        uSize: { value: new THREE.Vector2(width, height) },
        uRadius: { value: Math.min(width, height) * radiusRatio },
        uColorA: { value: rawColor(colorA) },
        uColorB: { value: rawColor(colorB) },
        uOpacity: { value: opacity },
        uHighlight: { value: 0 },
        uAccent: { value: Math.random() },
        uMap: { value: this.fallbackMap },
        uHasMap: { value: 0 },
        uImageAspect: { value: 1 },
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

  /** One textured plane per project: the single desktop preview source. */
  private buildProjectPlanes(): void {
    AMBIENT_LAYOUT.forEach((spot, index) => {
      const geometry = new THREE.PlaneGeometry(1, 1);
      const material = new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX,
        fragmentShader: CARD_FRAGMENT,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        toneMapped: false,
        uniforms: {
          uSize: { value: new THREE.Vector2(spot.w / spot.h, 1) },
          uRadius: { value: SLOT_RADIUS },
          uColorA: { value: rawColor(0x2f4a68) },
          uColorB: { value: rawColor(0x0f1624) },
          uOpacity: { value: 0 },
          uHighlight: { value: 0 },
          uAccent: { value: Math.random() },
          uMap: { value: this.fallbackMap },
          uHasMap: { value: 0 },
          uImageAspect: { value: 1 },
        },
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = 11;
      mesh.visible = false;

      this.disposables.push(geometry, material);
      this.showcaseGroup.add(mesh);

      this.projectPlanes.push({
        mesh,
        ambient: spot,
        phase: index * 1.7 + Math.random() * 0.8,
        drift: 0.22 + Math.random() * 0.12,
        position: new THREE.Vector3(spot.x, spot.y, spot.z),
        quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, spot.ry, 0)),
        size: new THREE.Vector2(spot.w, spot.h),
        opacity: 0,
        tilt: spot.ry,
        pitch: 0,
      });
    });
  }

  private loadProjectImages(): void {
    PROJECTS.forEach((project, index) => {
      const plane = this.projectPlanes[index];
      if (!plane) return;

      this.textureLoader.load(
        project.image,
        (texture) => {
          if (this.disposed) {
            texture.dispose();
            return;
          }

          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.magFilter = THREE.LinearFilter;

          const image = texture.image as { width?: number; height?: number } | undefined;
          const width = image?.width ?? 1;
          const height = image?.height ?? 1;

          const uniforms = plane.mesh.material.uniforms;
          uniforms.uMap.value = texture;
          uniforms.uImageAspect.value = width / Math.max(1, height);
          uniforms.uHasMap.value = 1;

          this.disposables.push(texture);
        },
        undefined,
        () => {
          /* Keep the procedural fallback frame if an image cannot load. */
        },
      );
    });
  }

  private buildTargets(): void {
    this.targets.set('hero', { position: [0.6, 0.4, 12.2], look: [1.2, 0.2, 0] });
    this.targets.set('about', { position: [-2.8, 1.2, 10.6], look: [-2.4, 1.6, -2] });
    this.targets.set('journey', { position: [4.2, 1.4, 11.2], look: [5.2, 1.6, -2] });
    this.targets.set('skills', { position: [0.4, -9.6, 10.2], look: [0.4, -9.7, -2] });
    this.targets.set('contact', { position: [0, 0.8, 14.2], look: [0, 0.8, 0] });

    WORK_TARGETS.forEach((spot, index) => {
      const stage = `work-${index}` as SectionStage;
      this.targets.set(stage, { position: spot.position, look: spot.look });
    });
  }

  /* ---------------------------------------------------------------- */
  /*  Public API                                                       */
  /* ---------------------------------------------------------------- */

  setStage(stage: SectionStage): void {
    this.stage = stage;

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
  }

  /** Active Work project (0..2). Drives which plane owns the right slot. */
  setProject(index: number): void {
    if (this.activeProject === index) return;
    this.activeProject = index;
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

  /**
   * Places the project planes every frame:
   * - Work stage: the active plane sits exactly inside the right-column slot rect.
   * - Hero / About: planes drift as dim ambient objects in the deep background.
   * - Other stages: planes fade out and hold position so they never cross text.
   */
  private updateProjectPlanes(elapsed: number): void {
    const workVisible = this.stage.startsWith('work');
    const ambientVisible = this.stage === 'hero' || this.stage === 'about';

    const rawRect = workVisible ? this.getWorkSlotRect?.() ?? null : null;
    const slot = rawRect && rawRect.width > 1 && rawRect.height > 1 ? rawRect : null;

    this.camera.updateMatrixWorld();
    tmpForward.set(0, 0, -1).applyQuaternion(this.camera.quaternion);
    tmpRight.set(1, 0, 0).applyQuaternion(this.camera.quaternion);
    tmpUp.set(0, 1, 0).applyQuaternion(this.camera.quaternion);

    let slotW = 1;
    let slotH = 1;
    if (slot) {
      const visH = 2 * SLOT_DISTANCE * Math.tan((this.camera.fov * Math.PI) / 360);
      const visW = visH * this.camera.aspect;
      const iw = Math.max(1, window.innerWidth);
      const ih = Math.max(1, window.innerHeight);
      const ndcX = ((slot.left + slot.width / 2) / iw) * 2 - 1;
      const ndcY = -(((slot.top + slot.height / 2) / ih) * 2 - 1);

      slotW = (slot.width / iw) * visW;
      slotH = (slot.height / ih) * visH;
      tmpSlotPos
        .copy(this.camera.position)
        .addScaledVector(tmpForward, SLOT_DISTANCE)
        .addScaledVector(tmpRight, ndcX * visW * 0.5)
        .addScaledVector(tmpUp, ndcY * visH * 0.5);
    }

    const k = this.reducedMotion ? 1 : 0.11;
    const parallaxX = this.reducedMotion ? 0 : this.pointer.x;
    const parallaxY = this.reducedMotion ? 0 : this.pointer.y;
    const inSlot = Boolean(slot) && workVisible;

    this.projectPlanes.forEach((plane, index) => {
      const isActive = index === this.activeProject;
      let targetW = plane.size.x;
      let targetH = plane.size.y;
      let targetTilt = plane.tilt;
      let targetPitch = plane.pitch;
      let targetOpacity = 0;
      let movePosition = false;

      if (inSlot) {
        const order = index - this.activeProject;
        if (isActive) {
          tmpTargetPos.copy(tmpSlotPos);
          targetW = slotW;
          targetH = slotH;
          targetTilt = WORK_TILT_Y + parallaxX * 0.07;
          targetPitch = -parallaxY * 0.045;
          targetOpacity = 1;
        } else {
          /* Inactive planes: off-axis, pushed back, nearly transparent. */
          const dir = order < 0 ? -1 : 1;
          tmpTargetPos
            .copy(tmpSlotPos)
            .addScaledVector(tmpForward, 1.4 + Math.abs(order) * 0.5)
            .addScaledVector(tmpRight, dir * slotW * 0.14);
          targetW = slotW;
          targetH = slotH;
          targetTilt = WORK_TILT_Y + dir * 0.14;
          targetPitch = 0;
          targetOpacity = 0.1;
        }
        movePosition = true;
      } else if (ambientVisible) {
        const float = this.reducedMotion ? 0 : Math.sin(elapsed * plane.drift + plane.phase) * 0.14;
        tmpTargetPos.set(plane.ambient.x, plane.ambient.y + float, plane.ambient.z);
        targetW = plane.ambient.w;
        targetH = plane.ambient.h;
        targetTilt = plane.ambient.ry;
        targetPitch = -0.04;
        targetOpacity = 0.24;
        movePosition = true;
      }

      if (movePosition) {
        plane.position.lerp(tmpTargetPos, k);
      }
      plane.size.x += (targetW - plane.size.x) * k;
      plane.size.y += (targetH - plane.size.y) * k;
      plane.tilt += (targetTilt - plane.tilt) * k;
      plane.pitch += (targetPitch - plane.pitch) * k;
      plane.opacity += (targetOpacity - plane.opacity) * k;

      tmpQuatB.setFromEuler(tmpEuler.set(plane.pitch, plane.tilt, 0));
      tmpQuat.copy(this.camera.quaternion).multiply(tmpQuatB);
      plane.quaternion.slerp(tmpQuat, k);

      plane.mesh.position.copy(plane.position);
      plane.mesh.quaternion.copy(plane.quaternion);
      plane.mesh.scale.set(Math.max(0.001, plane.size.x), Math.max(0.001, plane.size.y), 1);
      plane.mesh.visible = plane.opacity > 0.004;
      plane.mesh.renderOrder = isActive && inSlot ? 12 : 11;

      const uniforms = plane.mesh.material.uniforms;
      uniforms.uOpacity.value = plane.opacity;
      uniforms.uHighlight.value = isActive && inSlot ? 1 : 0;
      uniforms.uSize.value.set(plane.size.x / Math.max(0.001, plane.size.y), 1);
    });
  }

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

    this.camera.position.x += (this.flight.x - this.camera.position.x) * 0.09;
    this.camera.position.y += (this.flight.y - this.camera.position.y) * 0.09;
    this.camera.position.z += (this.flight.z - this.camera.position.z) * 0.09;

    this.look.x += (this.flight.lx - this.look.x) * 0.09;
    this.look.y += (this.flight.ly - this.look.y) * 0.09;
    this.look.z += (this.flight.lz - this.look.z) * 0.09;
    this.camera.lookAt(this.look);

    this.updateProjectPlanes(elapsed);

    for (const card of this.cards) {
      card.highlight += (card.highlightTarget - card.highlight) * 0.12;
      card.mesh.material.uniforms.uHighlight.value = card.highlight;

      const float = this.reducedMotion ? 0 : Math.sin(elapsed * card.drift + card.phase) * 0.11;
      card.mesh.position.y = card.base.y + float;
      card.mesh.rotation.z = card.baseRotZ + (this.reducedMotion ? 0 : Math.sin(elapsed * 0.28 + card.phase) * 0.008);

      const bump = 1 + card.highlight * 0.06;
      card.mesh.scale.set(card.width * bump, card.height * bump, 1);
    }

    this.renderer.render(this.scene, this.camera);
  };
}
