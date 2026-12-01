import * as THREE from 'three';
import { bakeSectionToCanvas } from './DomTextureBaker';
import type { SectionMeta } from '../data/trinityData';

export interface FlythroughCallbacks {
  onModeChange?: (is3D: boolean, morph: number) => void;
  onActiveSectionChange?: (sectionId: string) => void;
  onEngineReady?: (info: { webglSupported: boolean; usedHtmlInCanvas: boolean }) => void;
}

interface SectionEntry {
  meta: SectionMeta;
  el: HTMLElement;
  worldTop: number;
  worldHeight: number;
  domTop: number;
  domHeight: number;
  mesh: THREE.Mesh;
  texture: THREE.CanvasTexture;
  extrudedMeshes: THREE.Mesh[];
  elevatedPlates: THREE.Mesh[];
  envGroup: THREE.Group;
  envOriginY: number;
}

/**
 * Exact Shopify Editions-inspired upward quarter-pipe arc-length-preserving curve.
 * Integrates unit tangent (cos(theta), -sin(theta)) over [0, s] so:
 *  - Foreground (s < 0) sweeps forward & wide near the viewer without stretching
 *  - Upper sections (s > 0) curve progressively UPWARD toward vertical in the distance,
 *    keeping distant sections legible and monumental rather than vanishing edge-on.
 */
const BEND_GLSL_FN = /* glsl */ `
  uniform float uScrollWorldY;
  uniform float uMorph;

  float curveSlopeAngle(float u, float m) {
    // At s <= 0 (foreground floor), angle ~0.92 rad (~53 deg tilted back);
    // As s > 0 (rising into distance), curves upward smoothly toward ~0.10 rad (nearly upright wall)
    float baseAngle = u >= 0.0
      ? 0.92 * mix(1.0, 0.11, 1.0 - exp(-0.135 * u))
      : 0.92 + 0.14 * (1.0 - exp(0.18 * u));
    return m * baseAngle;
  }

  vec3 bendRibbon(vec3 worldPos, float zExtrude) {
    float s = worldPos.y + uScrollWorldY;
    float m = uMorph;

    // 10-step midpoint integration preserves true physical arc length (zero text compression!)
    float yAccum = 0.0;
    float zAccum = 0.0;
    const int STEPS = 10;
    float ds = s / float(STEPS);
    for (int i = 0; i < STEPS; i++) {
      float u = (float(i) + 0.5) * ds;
      float th = curveSlopeAngle(u, m);
      yAccum += cos(th) * ds;
      zAccum -= sin(th) * ds;
    }

    float thEnd = curveSlopeAngle(s, m);
    // Local surface normal along the curved ribbon
    float normY = sin(thEnd);
    float normZ = cos(thEnd);

    // Subtle lateral architectural curvature across X edges
    float lateralCurve = -m * 0.004 * (worldPos.x * worldPos.x);

    // Subtle pullback in 3D so wide foreground & side sculptures breathe
    float pullbackZ = -m * 1.15;

    vec3 outPos;
    outPos.x = worldPos.x;
    outPos.y = yAccum + zExtrude * normY * m;
    outPos.z = zAccum + lateralCurve + pullbackZ + zExtrude * normZ;
    return outPos;
  }
`;

const RIBBON_VERTEX_SHADER = /* glsl */ `
  ${BEND_GLSL_FN}
  uniform float uExtrudeOffset;
  varying vec2 vUv;
  varying float vDepth;
  varying float vSlope;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    float s = wp.y + uScrollWorldY;
    vSlope = curveSlopeAngle(s, uMorph);
    vec3 bent = bendRibbon(wp.xyz, uExtrudeOffset * uMorph);
    vec4 mvPos = viewMatrix * vec4(bent, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uMorph;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uShadeFactor;
  varying vec2 vUv;
  varying float vDepth;
  varying float vSlope;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    // Subtle directional lighting response along the curve (brighter where upright/foreground, gentle atmospheric depth far)
    float lightCurve = mix(1.0, 0.94 + 0.08 * cos(vSlope), uMorph);
    float fogDist = max(0.0, vDepth - 17.5);
    float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * fogDist * fogDist);
    fogFactor = clamp(fogFactor * uMorph, 0.0, 0.72);

    vec3 col = mix(tex.rgb * uShadeFactor * lightCurve, uFogColor, fogFactor);
    gl_FragColor = vec4(col, tex.a);
    #include <colorspace_fragment>
  }
`;

/**
 * Evaluates the exact same CPU curve position for anchored 3D spatial sculptures.
 */
function evalCpuRibbonPoint(s: number, m: number): { y: number; z: number; theta: number } {
  const slopeAt = (u: number) => {
    const base =
      u >= 0
        ? 0.92 * (1 + (0.11 - 1) * (1 - Math.exp(-0.135 * u)))
        : 0.92 + 0.14 * (1 - Math.exp(0.18 * u));
    return m * base;
  };
  let yAccum = 0;
  let zAccum = 0;
  const steps = 10;
  const ds = s / steps;
  for (let i = 0; i < steps; i++) {
    const u = (i + 0.5) * ds;
    const th = slopeAt(u);
    yAccum += Math.cos(th) * ds;
    zAccum -= Math.sin(th) * ds;
  }
  return { y: yAccum, z: zAccum - m * 1.15, theta: slopeAt(s) };
}

function createHeadingTexture(
  text: string,
  color = '#f4efe6',
  boxWidthPx = 640,
  boxHeightPx = 110,
  fontSizePx = 78,
  isExtrudeDepthLayer = false
): THREE.CanvasTexture {
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(64, Math.round(boxWidthPx * scale));
  canvas.height = Math.max(32, Math.round(boxHeightPx * scale));
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.scale(scale, scale);

  const font = `500 ${fontSizePx}px "Cinzel", Georgia, serif`;
  ctx.font = font;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  if (isExtrudeDepthLayer) {
    ctx.fillStyle = '#5c4616';
  } else {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = color;
  }

  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > boxWidthPx * 1.03 && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const lineH = fontSizePx * 0.99;
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 0, idx * lineH);
  });
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Builds museum-grade anatomical spatial sculptures (no arbitrary boxes or sci-fi tags).
 */
function buildSculpturalAnatomy(type: SectionMeta['anatomyType']): THREE.Group {
  const group = new THREE.Group();
  const goldMat = new THREE.LineBasicMaterial({
    color: 0xd4af37,
    transparent: true,
    opacity: 0,
  });
  const ivoryMat = new THREE.LineBasicMaterial({
    color: 0xf4efe6,
    transparent: true,
    opacity: 0,
  });

  if (type === 'cranium') {
    // Detailed sculpted wireframe cranium vault + orbital arches + mandible contour
    const vaultGeom = new THREE.IcosahedronGeometry(1.18, 2);
    const pos = vaultGeom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      z *= 1.22;
      if (y < -0.22) {
        x *= 0.68;
        z = z * 0.76 + 0.18;
      }
      pos.setXYZ(i, x, y * 1.1, z);
    }
    vaultGeom.computeVertexNormals();
    group.add(new THREE.LineSegments(new THREE.WireframeGeometry(vaultGeom), goldMat));

    // Coronal & sagittal reference sutures
    const sagittal = new THREE.TorusGeometry(1.26, 0.008, 6, 48);
    const sagMesh = new THREE.Mesh(
      sagittal,
      new THREE.MeshBasicMaterial({ color: 0xf3d57a, transparent: true, opacity: 0 })
    );
    sagMesh.rotation.y = Math.PI * 0.5;
    group.add(sagMesh);
  } else if (type === 'neural') {
    // Organic neural pathway arborization
    const branches = [
      [new THREE.Vector3(0, -1.6, 0), new THREE.Vector3(0.18, -0.5, 0.2), new THREE.Vector3(-0.14, 0.6, -0.1), new THREE.Vector3(0.4, 1.5, 0.15)],
      [new THREE.Vector3(0.1, -0.4, 0.15), new THREE.Vector3(-0.7, 0.35, 0.25), new THREE.Vector3(-1.05, 1.05, 0.05)],
      [new THREE.Vector3(-0.08, 0.45, -0.05), new THREE.Vector3(0.75, 1.0, -0.2), new THREE.Vector3(1.1, 1.65, 0.1)],
    ];
    branches.forEach((pts, idx) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.TubeGeometry(curve, 26, idx === 0 ? 0.045 : 0.024, 8, false);
      group.add(
        new THREE.LineSegments(new THREE.WireframeGeometry(tube), idx === 0 ? goldMat : ivoryMat)
      );
    });
  } else if (type === 'spine') {
    // Sculptural cervical-thoracic vertebral column (10 articulated vertebral segments)
    for (let v = -4; v <= 5; v++) {
      const y = v * 0.34;
      const zCurve = Math.sin(v * 0.32) * 0.28;
      const bodyGeom = new THREE.CylinderGeometry(0.32, 0.34, 0.16, 16);
      const bodyWire = new THREE.LineSegments(
        new THREE.WireframeGeometry(bodyGeom),
        v % 2 === 0 ? goldMat : ivoryMat
      );
      bodyWire.position.set(0, y, zCurve);
      bodyWire.rotation.x = Math.cos(v * 0.32) * 0.12;
      group.add(bodyWire);

      // Posterior spinous process arch
      const archGeom = new THREE.TorusGeometry(0.24, 0.014, 6, 18, Math.PI * 1.15);
      const arch = new THREE.Mesh(
        archGeom,
        new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0 })
      );
      arch.position.set(0, y, zCurve - 0.22);
      arch.rotation.x = Math.PI * 0.5;
      arch.rotation.z = -Math.PI * 0.08;
      group.add(arch);
    }
  } else if (type === 'axial') {
    // Axial anatomical imaging planes
    for (let s = -3; s <= 3; s++) {
      const r = 0.95 - Math.abs(s) * 0.1;
      const ringGeom = new THREE.RingGeometry(r * 0.72, r, 36);
      const slice = new THREE.LineSegments(
        new THREE.WireframeGeometry(ringGeom),
        s % 2 === 0 ? goldMat : ivoryMat
      );
      slice.rotation.x = Math.PI * 0.44;
      slice.position.y = s * 0.36;
      group.add(slice);
    }
  } else {
    // Quiet architectural horizon arc
    const arcGeom = new THREE.TorusGeometry(1.15, 0.012, 6, 48, Math.PI * 1.4);
    const arc = new THREE.Mesh(
      arcGeom,
      new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0 })
    );
    arc.rotation.y = 0.45;
    group.add(arc);
  }

  return group;
}

export class FlythroughEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private callbacks: FlythroughCallbacks;

  private sections: SectionEntry[] = [];
  private ribbonWidth = 11.4;
  private pxToWorld = 1;
  private flatCameraZ = 13.0;

  private morph = 0;
  private targetMorph = 0;
  private morphSpeed = 1 / 0.8;
  private inactivityTimer: number | null = null;

  private scrollY = 0;
  private smoothScrollY = 0;
  private rafId = 0;
  private isRunning = false;
  private disposed = false;
  private reducedMotion = false;

  private backdropArcs: THREE.LineSegments | null = null;
  private lastTime = performance.now();

  constructor(container: HTMLElement, callbacks: FlythroughCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 140);
    this.flatCameraZ = 5.0 / Math.tan(THREE.MathUtils.degToRad(42 / 2));
    this.camera.position.set(0, 0, this.flatCameraZ);
    this.camera.lookAt(0, 0, 0);

    try {
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x090807, 1);
      container.appendChild(renderer.domElement);
      this.renderer = renderer;
    } catch {
      this.callbacks.onEngineReady?.({ webglSupported: false, usedHtmlInCanvas: false });
      return;
    }

    this.scene.background = new THREE.Color(0x090807);
    this.scene.fog = new THREE.FogExp2(0x090807, 0.018);

    this.buildArchitecturalBackdrop();

    (window as unknown as Record<string, unknown>).__app = {
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      getState: () => ({
        morph: this.morph,
        targetMorph: this.targetMorph,
        scrollY: this.scrollY,
        smoothScrollY: this.smoothScrollY,
        sections: this.sections.length,
      }),
    };
  }

  private buildArchitecturalBackdrop() {
    // Whisper-quiet sweeping concentric horizon lines flanking the void (inspired by Shopify Editions backdrop)
    const verts: number[] = [];
    const radii = [8.5, 11.2, 14.5];
    radii.forEach((r) => {
      for (let i = 0; i < 48; i++) {
        const a0 = -Math.PI * 0.42 + (i / 48) * Math.PI * 0.84;
        const a1 = -Math.PI * 0.42 + ((i + 1) / 48) * Math.PI * 0.84;
        verts.push(
          Math.sin(a0) * r,
          Math.cos(a0) * r - 1.5,
          -14,
          Math.sin(a1) * r,
          Math.cos(a1) * r - 1.5,
          -14
        );
      }
    });
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0,
    });
    this.backdropArcs = new THREE.LineSegments(geom, mat);
    this.scene.add(this.backdropArcs);
  }

  public async mountSections(sectionMetaList: SectionMeta[]) {
    if (!this.renderer || this.disposed) return;

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const imgPromises: Promise<void>[] = [];
    sectionMetaList.forEach((meta) => {
      const el = document.getElementById(meta.id);
      if (!el) return;
      el.querySelectorAll('img').forEach((img) => {
        if (!img.complete) {
          imgPromises.push(
            new Promise((resolve) => {
              img.addEventListener('load', () => resolve(), { once: true });
              img.addEventListener('error', () => resolve(), { once: true });
              window.setTimeout(resolve, 1800);
            })
          );
        }
      });
    });
    if (imgPromises.length > 0) {
      await Promise.all(imgPromises);
    }
    if (this.disposed) return;

    this.clearSections();

    const vh = Math.max(1, window.innerHeight);
    this.pxToWorld = 10.0 / vh;

    const firstEl = document.getElementById(sectionMetaList[0]?.id);
    if (!firstEl) return;
    const firstRect = firstEl.getBoundingClientRect();
    const docScrollY = window.scrollY;
    const firstDocTop = firstRect.top + docScrollY;
    this.ribbonWidth = firstRect.width * this.pxToWorld;

    const docTopToWorldY = (docTopPx: number) => 5.0 - docTopPx * this.pxToWorld;

    let usedHtmlInCanvas = false;
    let runningBottomWorld = docTopToWorldY(firstDocTop);
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    sectionMetaList.forEach((meta, index) => {
      const el = document.getElementById(meta.id);
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const domTop = rect.top + docScrollY;
      const domHeight = rect.height;
      const worldHeight = domHeight * this.pxToWorld;

      const worldTop = index === 0 ? docTopToWorldY(domTop) : runningBottomWorld;
      const centerWorldY = worldTop - worldHeight * 0.5;
      runningBottomWorld = worldTop - worldHeight;

      const baked = bakeSectionToCanvas(el, Math.min(window.devicePixelRatio || 1, 2));
      if (baked.usedHtmlInCanvas) usedHtmlInCanvas = true;

      const tex = new THREE.CanvasTexture(baked.canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = Math.min(8, maxAniso);
      tex.needsUpdate = true;

      const segX = window.innerWidth < 768 ? 28 : 48;
      const segY = window.innerWidth < 768 ? 28 : 54;
      const geom = new THREE.PlaneGeometry(this.ribbonWidth, worldHeight, segX, segY);

      const mat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERTEX_SHADER,
        fragmentShader: RIBBON_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: tex },
          uScrollWorldY: { value: 0 },
          uMorph: { value: this.morph },
          uExtrudeOffset: { value: 0 },
          uFogColor: { value: new THREE.Color(0x090807) },
          uFogDensity: { value: 0.025 },
          uShadeFactor: { value: 1.0 },
        },
        side: THREE.FrontSide,
      });

      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(0, centerWorldY, 0);
      mesh.frustumCulled = false;
      this.scene.add(mesh);

      // True multi-layered 3D extruded typography (depth stack + crisp lit front face)
      const extrudedMeshes: THREE.Mesh[] = [];
      baked.headings.forEach((hd) => {
        const hw = Math.max(0.5, hd.w * this.ribbonWidth);
        const hh = Math.max(0.25, hd.h * worldHeight);
        const hx = (hd.x + hd.w * 0.5 - 0.5) * this.ribbonWidth;
        const hy = worldTop - (hd.y + hd.h * 0.5) * worldHeight;

        const frontTex = createHeadingTexture(
          hd.label,
          hd.color || '#f4efe6',
          hd.w * baked.widthPx,
          hd.h * baked.heightPx,
          hd.fontSizePx || 64,
          false
        );
        const depthTex = createHeadingTexture(
          hd.label,
          '#5c4616',
          hd.w * baked.widthPx,
          hd.h * baked.heightPx,
          hd.fontSizePx || 64,
          true
        );

        const hdGeom = new THREE.PlaneGeometry(hw, hh, 16, 4);

        // 3 subtle depth extrusion layers + 1 sharp top face
        const offsets = [0.1, 0.17, 0.24, 0.34];
        offsets.forEach((zOff, layerIdx) => {
          const isFront = layerIdx === offsets.length - 1;
          const hdMat = new THREE.ShaderMaterial({
            vertexShader: RIBBON_VERTEX_SHADER,
            fragmentShader: RIBBON_FRAGMENT_SHADER,
            uniforms: {
              uMap: { value: isFront ? frontTex : depthTex },
              uScrollWorldY: { value: 0 },
              uMorph: { value: this.morph },
              uExtrudeOffset: { value: zOff },
              uFogColor: { value: new THREE.Color(0x090807) },
              uFogDensity: { value: 0.022 },
              uShadeFactor: { value: isFront ? 1.04 : 0.72 },
            },
            transparent: true,
            depthWrite: isFront,
          });
          const hdMesh = new THREE.Mesh(hdGeom, hdMat);
          hdMesh.position.set(hx, hy, 0);
          hdMesh.frustumCulled = false;
          this.scene.add(hdMesh);
          extrudedMeshes.push(hdMesh);
        });
      });

      // Elevated 3D photographic / specimen slabs with subtle physical bezel thickness
      const elevatedPlates: THREE.Mesh[] = [];
      baked.plates.forEach((pl) => {
        const pw = pl.w * this.ribbonWidth;
        const ph = pl.h * worldHeight;
        const px = (pl.x + pl.w * 0.5 - 0.5) * this.ribbonWidth;
        const py = worldTop - (pl.y + pl.h * 0.5) * worldHeight;

        const plGeom = new THREE.PlaneGeometry(pw, ph, 16, 16);
        const plTex = new THREE.TextureLoader().load(pl.imgSrc || '/frames/frame_001.webp');
        plTex.colorSpace = THREE.SRGBColorSpace;
        plTex.anisotropy = Math.min(8, maxAniso);

        const plMat = new THREE.ShaderMaterial({
          vertexShader: RIBBON_VERTEX_SHADER,
          fragmentShader: RIBBON_FRAGMENT_SHADER,
          uniforms: {
            uMap: { value: plTex },
            uScrollWorldY: { value: 0 },
            uMorph: { value: this.morph },
            uExtrudeOffset: { value: 0.24 },
            uFogColor: { value: new THREE.Color(0x090807) },
            uFogDensity: { value: 0.022 },
            uShadeFactor: { value: 1.03 },
          },
        });
        const plMesh = new THREE.Mesh(plGeom, plMat);
        plMesh.position.set(px, py, 0);
        plMesh.frustumCulled = false;
        this.scene.add(plMesh);
        elevatedPlates.push(plMesh);
      });

      // Curated sculptural anatomical object anchored cleanly outside the left nav rail
      const sideSign = index % 2 === 0 ? 1 : -1;
      const envGroup = buildSculpturalAnatomy(meta.anatomyType);
      const envX =
        sideSign === 1
          ? this.ribbonWidth * 0.5 + 2.25
          : -(this.ribbonWidth * 0.5 + 2.85);
      envGroup.position.set(envX, centerWorldY, -1.1);
      this.scene.add(envGroup);

      this.sections.push({
        meta,
        el,
        worldTop,
        worldHeight,
        domTop,
        domHeight,
        mesh,
        texture: tex,
        extrudedMeshes,
        elevatedPlates,
        envGroup,
        envOriginY: centerWorldY,
      });
    });

    this.callbacks.onEngineReady?.({ webglSupported: true, usedHtmlInCanvas });
    this.scrollY = window.scrollY;
    this.smoothScrollY = this.scrollY;
    this.renderFrame(performance.now());
  }

  public notifyScroll(currentScrollY: number) {
    this.scrollY = currentScrollY;

    const midPx = currentScrollY + window.innerHeight * 0.42;
    for (let i = 0; i < this.sections.length; i++) {
      const s = this.sections[i];
      if (midPx >= s.domTop && midPx <= s.domTop + s.domHeight) {
        this.callbacks.onActiveSectionChange?.(s.meta.id);
        break;
      }
    }

    if (this.reducedMotion || !this.renderer) return;

    if (this.inactivityTimer !== null) {
      window.clearTimeout(this.inactivityTimer);
      this.inactivityTimer = null;
    }

    this.targetMorph = 1;
    this.morphSpeed = 1 / 0.8;
    this.ensureLoopRunning();

    // Exact 1,500ms inactivity transition back to flat 2D editorial page
    this.inactivityTimer = window.setTimeout(() => {
      this.inactivityTimer = null;
      this.targetMorph = 0;
      this.morphSpeed = 1 / 1.05;
      this.ensureLoopRunning();
    }, 1500);
  }

  public handleResize() {
    if (!this.renderer || this.disposed) return;
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.pxToWorld = 10.0 / height;
  }

  private ensureLoopRunning() {
    if (this.isRunning || this.disposed) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private loop = (now: number) => {
    if (this.disposed) return;
    this.renderFrame(now);

    const scrollSettled = Math.abs(this.scrollY - this.smoothScrollY) < 0.25;
    const morphSettled = Math.abs(this.targetMorph - this.morph) < 0.002;

    if (this.targetMorph === 0 && this.morph <= 0.002 && morphSettled && scrollSettled) {
      this.morph = 0;
      this.callbacks.onModeChange?.(false, 0);
      this.isRunning = false;
      return;
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private renderFrame(now: number) {
    if (!this.renderer) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    this.smoothScrollY = THREE.MathUtils.damp(this.smoothScrollY, this.scrollY, 9.0, dt);
    const scrollWorldY = this.smoothScrollY * this.pxToWorld;

    if (this.morph !== this.targetMorph) {
      const dir = Math.sign(this.targetMorph - this.morph);
      const dist = Math.abs(this.targetMorph - this.morph);
      const easeFactor = 0.65 + 0.75 * Math.sin(Math.min(1, dist) * Math.PI * 0.5);
      this.morph += dir * this.morphSpeed * easeFactor * dt;
      if ((dir > 0 && this.morph >= this.targetMorph) || (dir < 0 && this.morph <= this.targetMorph)) {
        this.morph = this.targetMorph;
      }
    }

    const m = this.morph;
    const is3D = m > 0.015;
    this.callbacks.onModeChange?.(is3D, m);

    // Camera glides smoothly along the upward quarter-pipe curve
    const subtleVelocityLift =
      Math.min(0.28, Math.abs(this.scrollY - this.smoothScrollY) * 0.002) * m;

    this.camera.position.set(
      0,
      1.75 * m - subtleVelocityLift,
      this.flatCameraZ + 1.45 * m
    );
    this.camera.lookAt(0, 2.35 * m, -3.4 * m);

    const envOpacity = THREE.MathUtils.smoothstep(m, 0.14, 0.86);

    for (let i = 0; i < this.sections.length; i++) {
      const s = this.sections[i];
      const mat = s.mesh.material as THREE.ShaderMaterial;
      mat.uniforms.uScrollWorldY.value = scrollWorldY;
      mat.uniforms.uMorph.value = m;

      for (let h = 0; h < s.extrudedMeshes.length; h++) {
        const hm = s.extrudedMeshes[h].material as THREE.ShaderMaterial;
        hm.uniforms.uScrollWorldY.value = scrollWorldY;
        hm.uniforms.uMorph.value = m;
        s.extrudedMeshes[h].visible = m > 0.001;
      }

      for (let p = 0; p < s.elevatedPlates.length; p++) {
        const pm = s.elevatedPlates[p].material as THREE.ShaderMaterial;
        pm.uniforms.uScrollWorldY.value = scrollWorldY;
        pm.uniforms.uMorph.value = m;
        s.elevatedPlates[p].visible = m > 0.001;
      }

      // Position sculptural anatomical cluster cleanly along the curved ribbon trajectory
      const d = s.envOriginY + scrollWorldY;
      const pt = evalCpuRibbonPoint(d, m);
      s.envGroup.position.y = pt.y;
      s.envGroup.position.z = pt.z - 0.9;
      s.envGroup.rotation.y = now * 0.00022 + i * 0.85;
      s.envGroup.scale.setScalar(0.65 + 0.35 * envOpacity);
      s.envGroup.visible = envOpacity > 0.01;

      s.envGroup.traverse((child) => {
        if (child instanceof THREE.LineSegments || child instanceof THREE.Mesh) {
          const cMat = child.material as THREE.Material & { opacity: number };
          if (cMat && 'opacity' in cMat) {
            cMat.opacity = envOpacity * 0.52;
          }
        }
      });
    }

    if (this.backdropArcs) {
      const bm = this.backdropArcs.material as THREE.LineBasicMaterial;
      bm.opacity = envOpacity * 0.14;
    }

    this.renderer.render(this.scene, this.camera);
  }

  private clearSections() {
    for (let i = 0; i < this.sections.length; i++) {
      const s = this.sections[i];
      this.scene.remove(s.mesh);
      s.mesh.geometry.dispose();
      (s.mesh.material as THREE.Material).dispose();
      s.texture.dispose();

      s.extrudedMeshes.forEach((m) => {
        this.scene.remove(m);
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });

      s.elevatedPlates.forEach((p) => {
        this.scene.remove(p);
        p.geometry.dispose();
        (p.material as THREE.Material).dispose();
      });

      this.scene.remove(s.envGroup);
      s.envGroup.traverse((obj) => {
        if ('geometry' in obj && obj.geometry instanceof THREE.BufferGeometry) {
          obj.geometry.dispose();
        }
        if ('material' in obj && obj.material instanceof THREE.Material) {
          obj.material.dispose();
        }
      });
    }
    this.sections = [];
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    if (this.inactivityTimer !== null) {
      window.clearTimeout(this.inactivityTimer);
    }
    this.clearSections();
    if (this.backdropArcs) {
      this.backdropArcs.geometry.dispose();
      (this.backdropArcs.material as THREE.Material).dispose();
    }
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentElement === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
    }
  }
}
