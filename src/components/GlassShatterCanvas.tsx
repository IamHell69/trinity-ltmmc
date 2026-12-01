import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface GlassShatterCanvasProps {
  /** Normalized impact coordinates in [0, 1] where (0,0) is top-left */
  impact: { x: number; y: number };
  /** Already-decoded final TRINITY image for zero-latency synchronous WebGL upload */
  preloadedImage: HTMLImageElement | null;
  /** Fallback path if preloadedImage wasn't passed */
  imageUrl: string;
  /** Fires immediately after Frame 0 (intact sheet) has rendered to WebGL */
  onFirstFrameRendered?: () => void;
  /** Called once all broken shards have fallen clear of the viewport */
  onComplete: () => void;
}

interface ShardBody {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  delay: number;
}

function mapScreenToImageUV(
  nx: number,
  ny: number,
  viewAspect: number,
  imgAspect: number
): [number, number] {
  const isPortrait = viewAspect < 1.05;
  let u = nx;
  let v = 1 - ny;

  if (!isPortrait) {
    if (viewAspect > imgAspect) {
      const scaleY = imgAspect / viewAspect;
      v = (v - 0.5) * scaleY + 0.5;
    } else {
      const scaleX = viewAspect / imgAspect;
      u = (u - 0.5) * scaleX + 0.5;
    }
  } else {
    const scaleY = viewAspect / imgAspect;
    v = (v - 0.5) / scaleY + 0.5;
  }

  return [
    Math.min(1, Math.max(0, u)),
    Math.min(1, Math.max(0, v)),
  ];
}

export function GlassShatterCanvas({
  impact,
  preloadedImage,
  imageUrl,
  onFirstFrameRendered,
  onComplete,
}: GlassShatterCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onFirstFrameRef = useRef(onFirstFrameRendered);
  const onCompleteRef = useRef(onComplete);
  onFirstFrameRef.current = onFirstFrameRendered;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const aspect = width / Math.max(1, height);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fov = 45;
    const camZ = 10;
    const camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 100);
    camera.position.set(0, 0, camZ);

    const halfH = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * camZ;
    const halfW = halfH * aspect;
    const viewW = halfW * 2;
    const viewH = halfH * 2;

    let disposed = false;
    let rafId = 0;

    const startWithTexture = (texture: THREE.Texture) => {
      if (disposed) {
        texture.dispose();
        return;
      }

      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.needsUpdate = true;

      const imgObj = texture.image as { width?: number; height?: number } | undefined;
      const imgAspect =
        imgObj && imgObj.height ? (imgObj.width || 1920) / imgObj.height : 16 / 9;

      // Radial concentric fracture rings centered at exact tap point
      const rings: Array<{ r: number; pts: Array<{ x: number; y: number }> }> = [];
      const sectorCount = 20;
      const radii = [0.06, 0.17, 0.35, 0.64, 1.05, 1.8];

      const baseAngles: number[] = [];
      for (let s = 0; s < sectorCount; s++) {
        const base = (s / sectorCount) * Math.PI * 2;
        baseAngles.push(base + (Math.random() - 0.5) * 0.12);
      }

      for (let ri = 0; ri < radii.length; ri++) {
        const rBase = radii[ri];
        const pts: Array<{ x: number; y: number }> = [];
        for (let s = 0; s < sectorCount; s++) {
          const ang =
            baseAngles[s] + (ri % 2 === 0 ? 0.035 : -0.045) + (Math.random() - 0.5) * 0.08;
          const r = rBase * (0.88 + Math.random() * 0.24);
          const px = Math.min(1.22, Math.max(-0.22, impact.x + Math.cos(ang) * r));
          const py = Math.min(1.22, Math.max(-0.22, impact.y + Math.sin(ang) * r * aspect));
          pts.push({ x: px, y: py });
        }
        rings.push({ r: rBase, pts });
      }

      const shards: ShardBody[] = [];
      // Solid opaque MeshBasicMaterial preserves 100% of trinity_final.jpg luminance with zero see-through flash
      const shardMat = new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.DoubleSide,
        transparent: false,
        opacity: 1,
      });

      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xf3d57a,
        transparent: true,
        opacity: 0.9,
      });

      const createTriangleShard = (
        p0: { x: number; y: number },
        p1: { x: number; y: number },
        p2: { x: number; y: number },
        ringIndex: number
      ) => {
        const toWorld = (p: { x: number; y: number }) =>
          new THREE.Vector3((p.x - 0.5) * viewW, (0.5 - p.y) * viewH, 0);

        const w0 = toWorld(p0);
        const w1 = toWorld(p1);
        const w2 = toWorld(p2);

        const centroid = new THREE.Vector3().add(w0).add(w1).add(w2).divideScalar(3);
        const l0 = w0.clone().sub(centroid);
        const l1 = w1.clone().sub(centroid);
        const l2 = w2.clone().sub(centroid);

        const geom = new THREE.BufferGeometry();
        geom.setAttribute(
          'position',
          new THREE.BufferAttribute(
            new Float32Array([l0.x, l0.y, l0.z, l1.x, l1.y, l1.z, l2.x, l2.y, l2.z]),
            3
          )
        );

        const uv0 = mapScreenToImageUV(p0.x, p0.y, aspect, imgAspect);
        const uv1 = mapScreenToImageUV(p1.x, p1.y, aspect, imgAspect);
        const uv2 = mapScreenToImageUV(p2.x, p2.y, aspect, imgAspect);
        geom.setAttribute(
          'uv',
          new THREE.BufferAttribute(
            new Float32Array([uv0[0], uv0[1], uv1[0], uv1[1], uv2[0], uv2[1]]),
            2
          )
        );

        const mesh = new THREE.Mesh(geom, shardMat);
        mesh.position.copy(centroid);
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geom), edgeMat));
        scene.add(mesh);

        const impWorld = new THREE.Vector3(
          (impact.x - 0.5) * viewW,
          (0.5 - impact.y) * viewH,
          0
        );
        const dir = centroid.clone().sub(impWorld);
        const dist = Math.max(0.25, dir.length());
        dir.normalize();

        const impulse = (3.1 / (1 + dist * 0.35)) * (0.75 + Math.random() * 0.55);

        shards.push({
          mesh,
          vx: dir.x * impulse + (Math.random() - 0.5) * 1.35,
          vy: dir.y * impulse * 0.55 + (Math.random() - 0.2) * 1.15,
          vz: (Math.random() - 0.35) * 3.2 + (ringIndex === 0 ? 1.4 : 0.25),
          rx: (Math.random() - 0.5) * 5.0,
          ry: (Math.random() - 0.5) * 5.5,
          rz: (Math.random() - 0.5) * 3.8,
          // Hold intact fractured pane briefly (90ms) so the glass crack reads cleanly before gravity pulls shards down
          delay: 0.09 + ringIndex * 0.018 + Math.random() * 0.025,
        });
      };

      const origin = { x: impact.x, y: impact.y };
      for (let s = 0; s < sectorCount; s++) {
        const next = (s + 1) % sectorCount;
        createTriangleShard(origin, rings[0].pts[s], rings[0].pts[next], 0);
      }

      for (let ri = 0; ri < rings.length - 1; ri++) {
        const inner = rings[ri].pts;
        const outer = rings[ri + 1].pts;
        for (let s = 0; s < sectorCount; s++) {
          const next = (s + 1) % sectorCount;
          if ((s + ri) % 2 === 0) {
            createTriangleShard(inner[s], outer[s], outer[next], ri + 1);
            createTriangleShard(inner[s], outer[next], inner[next], ri + 1);
          } else {
            createTriangleShard(inner[s], outer[s], inner[next], ri + 1);
            createTriangleShard(inner[next], outer[s], outer[next], ri + 1);
          }
        }
      }

      // Synchronously paint Frame 0 (solid unbroken glass sheet with fracture lines) before revealing Dashboard behind
      renderer.render(scene, camera);
      onFirstFrameRef.current?.();

      const startTime = performance.now();
      let lastTime = startTime;
      const gravity = -20.5;

      const animate = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.033, (now - lastTime) / 1000);
        const elapsed = (now - startTime) / 1000;
        lastTime = now;

        let activeVisible = 0;
        edgeMat.opacity = Math.max(0.25, 0.92 - elapsed * 0.45);

        for (let i = 0; i < shards.length; i++) {
          const sh = shards[i];
          if (elapsed < sh.delay) {
            activeVisible++;
            continue;
          }
          sh.vy += gravity * dt;
          sh.mesh.position.x += sh.vx * dt;
          sh.mesh.position.y += sh.vy * dt;
          sh.mesh.position.z += sh.vz * dt;
          sh.mesh.rotation.x += sh.rx * dt;
          sh.mesh.rotation.y += sh.ry * dt;
          sh.mesh.rotation.z += sh.rz * dt;

          if (sh.mesh.position.y > -halfH - 5.5) {
            activeVisible++;
          }
        }

        if (elapsed > 1.25) {
          shardMat.transparent = true;
          shardMat.opacity = Math.max(0, 1 - (elapsed - 1.25) / 0.35);
        }

        renderer.render(scene, camera);

        if (activeVisible === 0 || elapsed > 1.65) {
          disposed = true;
          onCompleteRef.current();
          return;
        }

        rafId = requestAnimationFrame(animate);
      };

      rafId = requestAnimationFrame(animate);
    };

    if (preloadedImage && preloadedImage.complete && preloadedImage.naturalWidth > 0) {
      const syncTex = new THREE.Texture(preloadedImage);
      startWithTexture(syncTex);
    } else {
      new THREE.TextureLoader().load(
        imageUrl,
        startWithTexture,
        undefined,
        () => {
          if (!disposed) {
            onFirstFrameRef.current?.();
            onCompleteRef.current();
          }
        }
      );
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [impact.x, impact.y, preloadedImage, imageUrl]);

  return <div ref={containerRef} className="shatter-webgl-overlay" aria-hidden="true" />;
}
