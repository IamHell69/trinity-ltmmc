import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

export interface TedxScrollState {
  progress: number;
  settled: number;
}

interface TedxScene3DProps {
  scrollStateRef: React.MutableRefObject<TedxScrollState>;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createRoundedRectPath(w: number, h: number, r: number): THREE.Path {
  const p = new THREE.Path();
  const hw = w / 2;
  const hh = h / 2;
  p.moveTo(-hw + r, -hh);
  p.lineTo(hw - r, -hh);
  p.quadraticCurveTo(hw, -hh, hw, -hh + r);
  p.lineTo(hw, hh - r);
  p.quadraticCurveTo(hw, hh, hw - r, hh);
  p.lineTo(-hw + r, hh);
  p.quadraticCurveTo(-hw, hh, -hw, hh - r);
  p.lineTo(-hw, -hh + r);
  p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return p;
}

/**
 * Section 01: Matte-red metallic beveled X framed by brutalist concrete pillars & hanging chains.
 */
function ArrivalMonument({
  scrollStateRef,
}: {
  scrollStateRef: React.MutableRefObject<TedxScrollState>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.SpotLight>(null);
  const pillarLightRef = useRef<THREE.DirectionalLight>(null);

  const armGeometry = useMemo(() => {
    const shape = createRoundedRectShape(0.6, 3.55, 0.04);
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 4,
    });
    geom.center();
    return geom;
  }, []);

  const chainOffsets = useMemo(() => [-2.7, -2.25, 2.25, 2.7], []);
  const chainLinkYs = useMemo(() => [-1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2], []);

  useFrame(() => {
    const p = scrollStateRef.current.progress;
    const reveal = THREE.MathUtils.smoothstep(p, 0.01, 0.11);
    if (keyLightRef.current) {
      keyLightRef.current.intensity = 16 + reveal * 44;
    }
    if (pillarLightRef.current) {
      pillarLightRef.current.intensity = 0.25 + reveal * 1.85;
    }
    if (groupRef.current) {
      groupRef.current.visible = p < 0.28;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <spotLight
        ref={keyLightRef}
        position={[3.8, 4.2, 4.8]}
        angle={0.58}
        penumbra={0.65}
        intensity={20}
        color="#fff2ec"
        castShadow
      />
      <directionalLight
        ref={pillarLightRef}
        position={[-4.5, 2.5, 3.8]}
        intensity={0.4}
        color="#d8d6de"
      />

      {/* Monumental Matte-Red Metallic X */}
      <group>
        <mesh geometry={armGeometry} rotation={[0, 0, Math.PI / 4]} castShadow receiveShadow>
          <meshStandardMaterial color="#d80024" roughness={0.38} metalness={0.44} />
        </mesh>
        <mesh geometry={armGeometry} rotation={[0, 0, -Math.PI / 4]} castShadow receiveShadow>
          <meshStandardMaterial color="#d80024" roughness={0.38} metalness={0.44} />
        </mesh>
      </group>

      {/* Architectural Concrete Pillars */}
      <mesh position={[-3.75, 0, -1.25]} receiveShadow>
        <boxGeometry args={[0.92, 12, 1.25]} />
        <meshStandardMaterial color="#232327" roughness={0.88} metalness={0.08} />
      </mesh>
      <mesh position={[3.75, 0, -1.25]} receiveShadow>
        <boxGeometry args={[0.92, 12, 1.25]} />
        <meshStandardMaterial color="#232327" roughness={0.88} metalness={0.08} />
      </mesh>
      <mesh position={[-5.3, 0, -3.9]}>
        <boxGeometry args={[0.78, 14, 0.95]} />
        <meshStandardMaterial color="#151518" roughness={0.92} metalness={0.05} />
      </mesh>
      <mesh position={[5.3, 0, -3.9]}>
        <boxGeometry args={[0.78, 14, 0.95]} />
        <meshStandardMaterial color="#151518" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Hanging Chains */}
      {chainOffsets.map((cx, idx) => (
        <group key={cx} position={[cx, 0.6, idx % 2 === 0 ? -0.45 : -1.55]}>
          <mesh>
            <cylinderGeometry args={[0.016, 0.016, 10, 8]} />
            <meshStandardMaterial color="#55555e" roughness={0.32} metalness={0.85} />
          </mesh>
          {chainLinkYs.map((cy) => (
            <mesh key={cy} position={[0, cy, 0]} rotation={[0, cy * 0.8, 0]}>
              <torusGeometry args={[0.045, 0.011, 6, 12]} />
              <meshStandardMaterial color="#676772" roughness={0.32} metalness={0.85} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/**
 * Section 02: Ambient crossed architectural red light beams in the Idea corridor.
 */
function IdeaCorridor({
  scrollStateRef,
}: {
  scrollStateRef: React.MutableRefObject<TedxScrollState>;
}) {
  const matARef = useRef<THREE.MeshBasicMaterial>(null);
  const matBRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    const p = scrollStateRef.current.progress;
    const vis =
      THREE.MathUtils.smoothstep(p, 0.16, 0.24) * (1 - THREE.MathUtils.smoothstep(p, 0.39, 0.45));
    if (matARef.current) matARef.current.opacity = vis * 0.22;
    if (matBRef.current) matBRef.current.opacity = vis * 0.22;
  });

  return (
    <group position={[0, 0, -17]}>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[0.05, 16]} />
        <meshBasicMaterial ref={matARef} color="#eb0028" transparent opacity={0} />
      </mesh>
      <mesh rotation={[0, 0, -Math.PI / 4]}>
        <planeGeometry args={[0.05, 16]} />
        <meshBasicMaterial ref={matBRef} color="#eb0028" transparent opacity={0} />
      </mesh>
    </group>
  );
}

/**
 * Section 03: Procedural monumental 3D "01" architecture.
 */
function InauguralEdition01({
  scrollStateRef,
}: {
  scrollStateRef: React.MutableRefObject<TedxScrollState>;
}) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);
  const spotRef = useRef<THREE.SpotLight>(null);

  const { zeroGeom, oneGeom, accentZeroGeom, accentOneGeom } = useMemo(() => {
    const outer0 = createRoundedRectShape(1.95, 3.55, 0.92);
    outer0.holes.push(createRoundedRectPath(0.95, 2.48, 0.45));
    const zeroGeom = new THREE.ExtrudeGeometry(outer0, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 4,
    });
    zeroGeom.center();

    const accent0 = createRoundedRectShape(1.99, 3.59, 0.93);
    accent0.holes.push(createRoundedRectPath(0.92, 2.45, 0.44));
    const accentZeroGeom = new THREE.ExtrudeGeometry(accent0, {
      depth: 0.05,
      bevelEnabled: false,
    });
    accentZeroGeom.center();

    const s1 = new THREE.Shape();
    s1.moveTo(-0.32, -1.77);
    s1.lineTo(0.42, -1.77);
    s1.lineTo(0.42, 1.77);
    s1.lineTo(-0.22, 1.77);
    s1.lineTo(-0.78, 1.18);
    s1.lineTo(-0.56, 0.78);
    s1.lineTo(-0.32, 0.98);
    s1.closePath();

    const oneGeom = new THREE.ExtrudeGeometry(s1, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 4,
    });
    oneGeom.center();

    const accentOneGeom = new THREE.ExtrudeGeometry(s1, {
      depth: 0.05,
      bevelEnabled: false,
    });
    accentOneGeom.center();

    return { zeroGeom, oneGeom, accentZeroGeom, accentOneGeom };
  }, []);

  useFrame(() => {
    const { progress, settled } = scrollStateRef.current;
    const local = THREE.MathUtils.clamp((progress - 0.4) / 0.22, 0, 1);

    if (rootGroupRef.current) {
      rootGroupRef.current.visible = progress > 0.36 && progress < 0.67;
    }

    if (orbitGroupRef.current) {
      const targetRotY = THREE.MathUtils.lerp(0.84, -0.18, local) * (1 - settled * 0.75);
      orbitGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        orbitGroupRef.current.rotation.y,
        targetRotY,
        0.14
      );
    }

    if (spotRef.current) {
      const vis =
        THREE.MathUtils.smoothstep(progress, 0.4, 0.47) *
        (1 - THREE.MathUtils.smoothstep(progress, 0.61, 0.67));
      spotRef.current.intensity = vis * 62;
    }
  });

  return (
    <group ref={rootGroupRef} position={[0, 0, -34]}>
      <spotLight
        ref={spotRef}
        position={[3.6, 4.5, 5.2]}
        angle={0.55}
        penumbra={0.6}
        intensity={0}
        color="#fff2ec"
      />
      <group ref={orbitGroupRef}>
        <group position={[-1.12, 0, 0]}>
          <mesh geometry={zeroGeom} castShadow receiveShadow>
            <meshStandardMaterial color="#18181b" roughness={0.34} metalness={0.62} />
          </mesh>
          <mesh geometry={accentZeroGeom} position={[0, 0, 0.39]}>
            <meshStandardMaterial color="#eb0028" roughness={0.36} metalness={0.45} />
          </mesh>
        </group>
        <group position={[1.18, 0, 0]}>
          <mesh geometry={oneGeom} castShadow receiveShadow>
            <meshStandardMaterial color="#18181b" roughness={0.34} metalness={0.62} />
          </mesh>
          <mesh geometry={accentOneGeom} position={[0, 0, 0.39]}>
            <meshStandardMaterial color="#eb0028" roughness={0.36} metalness={0.45} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * Section 05: Empty stage -> overhead spotlight switches on -> iconic TEDx red circular platform.
 */
function TheStagePlatform({
  scrollStateRef,
}: {
  scrollStateRef: React.MutableRefObject<TedxScrollState>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spotRef = useRef<THREE.SpotLight>(null);
  const beamMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const discMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(() => {
    const p = scrollStateRef.current.progress;
    // Keep stage hidden during Section 04 Voices so it never peeks behind gallery/announcement text
    if (groupRef.current) {
      groupRef.current.visible = p > 0.78;
    }
    const spotOn = THREE.MathUtils.smoothstep(p, 0.84, 0.92);
    if (spotRef.current) {
      spotRef.current.intensity = spotOn * 120;
    }
    if (beamMatRef.current) {
      beamMatRef.current.opacity = spotOn * 0.085;
    }
    if (discMatRef.current) {
      discMatRef.current.emissiveIntensity = spotOn * 0.16;
    }
  });

  return (
    <group ref={groupRef} position={[0, -1.35, -72]}>
      <spotLight
        ref={spotRef}
        position={[0, 9.2, 0.6]}
        angle={0.42}
        penumbra={0.55}
        intensity={0}
        color="#fff0e8"
        castShadow
      />
      <mesh position={[0, 4.4, 0]}>
        <coneGeometry args={[3.1, 8.8, 48, 1, true]} />
        <meshBasicMaterial
          ref={beamMatRef}
          color="#ffd8d8"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 0]} receiveShadow>
        <circleGeometry args={[14, 64]} />
        <meshStandardMaterial color="#050506" roughness={0.86} metalness={0.18} />
      </mesh>

      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.35, 2.48, 0.24, 64]} />
        <meshStandardMaterial
          ref={discMatRef}
          color="#d80024"
          emissive="#8a0014"
          emissiveIntensity={0}
          roughness={0.44}
          metalness={0.28}
        />
      </mesh>

      <mesh position={[0, -0.09, 0]} receiveShadow>
        <cylinderGeometry args={[2.68, 2.75, 0.09, 64]} />
        <meshStandardMaterial color="#18181b" roughness={0.42} metalness={0.7} />
      </mesh>

      <group position={[0, 0.125, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
          <planeGeometry args={[0.1, 2.2]} />
          <meshStandardMaterial color="#1a0206" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, -Math.PI / 4]}>
          <planeGeometry args={[0.1, 2.2]} />
          <meshStandardMaterial color="#1a0206" roughness={0.55} metalness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

function CameraRig({
  scrollStateRef,
}: {
  scrollStateRef: React.MutableRefObject<TedxScrollState>;
}) {
  const { camera, pointer, size } = useThree();
  const lookTarget = useRef(new THREE.Vector3(0.18, 0.14, 0));
  const desiredPos = useRef(new THREE.Vector3(0.44, 0.32, 1.36));
  const desiredLook = useRef(new THREE.Vector3(0.18, 0.14, 0));

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    const { progress: p, settled } = scrollStateRef.current;
    const isMobile = size.width < 768;
    const fovScale = isMobile ? 1.58 : 1.0;

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = isMobile ? 54 : 44;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
    }

    if (p < 0.13) {
      // Section 01a: Extreme close-up -> pull backwards to reveal complete X, concrete pillars & chains
      const t = THREE.MathUtils.smoothstep(p, 0, 0.12);
      desiredPos.current.set(
        THREE.MathUtils.lerp(0.44, 0, t),
        THREE.MathUtils.lerp(0.32, 0.04, t),
        THREE.MathUtils.lerp(1.36, 7.2 * fovScale, t)
      );
      desiredLook.current.set(
        THREE.MathUtils.lerp(0.18, 0, t),
        THREE.MathUtils.lerp(0.14, 0, t),
        0
      );
    } else if (p < 0.22) {
      // Section 01b: Pass cleanly through intersection of X into Section 02
      const t = THREE.MathUtils.smoothstep(p, 0.13, 0.22);
      desiredPos.current.set(0, 0.04 * (1 - t), THREE.MathUtils.lerp(7.2 * fovScale, -7.5, t));
      desiredLook.current.set(0, 0, THREE.MathUtils.lerp(0, -22, t));
    } else if (p < 0.42) {
      // Section 02: The Idea
      const t = THREE.MathUtils.smoothstep(p, 0.22, 0.42);
      desiredPos.current.set(0, 0, THREE.MathUtils.lerp(-7.5, -24, t));
      desiredLook.current.set(0, 0, THREE.MathUtils.lerp(-22, -34, t));
    } else if (p < 0.64) {
      // Section 03: Monumental 01
      const t = THREE.MathUtils.smoothstep(p, 0.42, 0.64);
      const dist = isMobile ? 9.2 : 6.6;
      desiredPos.current.set(
        THREE.MathUtils.lerp(-0.9, 0.15, t),
        THREE.MathUtils.lerp(0.25, 0.0, t),
        THREE.MathUtils.lerp(-24, -34 + dist, t)
      );
      desiredLook.current.set(0, 0, -34);
    } else if (p < 0.81) {
      // Section 04: Quiet dark corridor for The Voices
      const t = THREE.MathUtils.smoothstep(p, 0.64, 0.81);
      desiredPos.current.set(0, 0, THREE.MathUtils.lerp(-27.4, -56, t));
      desiredLook.current.set(0, 0, THREE.MathUtils.lerp(-34, -72, t));
    } else {
      // Section 05: Empty stage -> spotlight illuminates red circular platform
      const t = THREE.MathUtils.smoothstep(p, 0.81, 0.94);
      const stageDist = isMobile ? 10.6 : 8.4;
      desiredPos.current.set(
        0,
        THREE.MathUtils.lerp(0.2, 1.35, t),
        THREE.MathUtils.lerp(-56, -72 + stageDist, t)
      );
      desiredLook.current.set(0, -1.05, -72);
    }

    const cursorGain = (1 - settled) * (p < 0.22 ? 0.34 : 0.2);
    desiredPos.current.x += pointer.x * cursorGain;
    desiredPos.current.y += pointer.y * cursorGain * 0.65;

    const dampFactor = 1 - Math.exp(-7.5 * dt);
    camera.position.lerp(desiredPos.current, dampFactor);
    lookTarget.current.lerp(desiredLook.current, dampFactor);
    camera.lookAt(lookTarget.current);
  });

  return null;
}

export function TedxScene3D({ scrollStateRef }: TedxScene3DProps) {
  return (
    <div className="tedx-canvas-layer" aria-hidden="true">
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [0.44, 0.32, 1.36], fov: 44, near: 0.1, far: 110 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#000000']} />
        <fog attach="fog" args={['#000000', 12, 34]} />

        <Environment resolution={128}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#fff2ec"
            scale={[10, 2, 1]}
            position={[4, 6, 4]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#eb0028"
            scale={[6, 8, 1]}
            position={[-6, 1, 2]}
            target={[0, 0, 0]}
          />
        </Environment>

        <ambientLight intensity={0.16} />

        <CameraRig scrollStateRef={scrollStateRef} />
        <ArrivalMonument scrollStateRef={scrollStateRef} />
        <IdeaCorridor scrollStateRef={scrollStateRef} />
        <InauguralEdition01 scrollStateRef={scrollStateRef} />
        <TheStagePlatform scrollStateRef={scrollStateRef} />
      </Canvas>
    </div>
  );
}
