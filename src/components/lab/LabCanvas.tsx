import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { PROJECTS, nodeIndex, nodePosition, projectById, type NodeShape, type Pillar } from "@/lib/profile";
import { setLabFocus, setLabMotion } from "@/lib/audio";
import {
  BLUE,
  CORAL,
  CYAN,
  CYAN_SOFT,
  DIM,
  ICE,
  MAGENTA,
  METAL,
  PILLAR_COLOR,
  VIOLET,
  VOID,
} from "@/lib/palette";
import { useLab } from "@/lib/store";

const _lookGoal = new THREE.Vector3();

function cloudPoints(count: number, inner: number, outer: number) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const cyan = new THREE.Color(CYAN);
  const cyanSoft = new THREE.Color(CYAN_SOFT);
  const blue = new THREE.Color(BLUE);
  const magenta = new THREE.Color(MAGENTA);
  const coral = new THREE.Color(CORAL);
  const tmp = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const r = inner + Math.pow(Math.random(), 0.55) * (outer - inner);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.62;
    positions[i * 3 + 2] = r * Math.cos(phi);
    const pick = Math.random();
    if (pick < 0.52) tmp.copy(cyan).lerp(cyanSoft, Math.random());
    else if (pick < 0.78) tmp.copy(blue).lerp(cyan, Math.random() * 0.5);
    else if (pick < 0.93) tmp.copy(magenta).lerp(blue, Math.random() * 0.35);
    else tmp.copy(coral).lerp(magenta, Math.random() * 0.4);
    const shade = 0.42 + Math.random() * 0.58;
    colors[i * 3] = tmp.r * shade;
    colors[i * 3 + 1] = tmp.g * shade;
    colors[i * 3 + 2] = tmp.b * shade;
  }
  return { positions, colors };
}

function StarField() {
  const ref = useRef<THREE.Points>(null);
  const reduced = useLab((s) => s.reducedMotion);
  const geo = useMemo(() => {
    const { positions, colors } = cloudPoints(1400, 7, 26);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    if (reduced || !ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.1) * 0.012;
  });

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <points ref={ref} geometry={geo} frustumCulled={false} raycast={() => null}>
      <pointsMaterial
        size={0.038}
        vertexColors
        transparent
        opacity={0.72}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function Core() {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  const reduced = useLab((s) => s.reducedMotion);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.1);
    if (!group.current) return;
    if (!reduced) {
      group.current.rotation.y += d * 0.18;
      group.current.rotation.x += d * 0.04;
    }
    if (inner.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 0.9) * 0.035;
      inner.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={group} raycast={() => null}>
      <mesh>
        <torusKnotGeometry args={[0.72, 0.185, 220, 28, 2, 3]} />
        <meshPhysicalMaterial
          color={METAL}
          metalness={0.52}
          roughness={0.2}
          emissive={CYAN}
          emissiveIntensity={1.2}
          clearcoat={0.8}
          clearcoatRoughness={0.22}
          iridescence={1}
          iridescenceIOR={1.3}
          iridescenceThicknessRange={[120, 420]}
          envMapIntensity={0.45}
        />
      </mesh>
      <mesh ref={inner}>
        <icosahedronGeometry args={[1.22, 1]} />
        <meshBasicMaterial color={CYAN} wireframe transparent opacity={0.32} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.55, 0.006, 8, 96]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.62} toneMapped={false} />
      </mesh>
      <mesh rotation={[0.6, 0.4, 0.2]}>
        <torusGeometry args={[1.82, 0.005, 8, 96]} />
        <meshBasicMaterial color={MAGENTA} transparent opacity={0.45} toneMapped={false} />
      </mesh>
      <mesh rotation={[-0.5, 0.8, 0.3]}>
        <torusGeometry args={[2.12, 0.004, 8, 120]} />
        <meshBasicMaterial color={VIOLET} transparent opacity={0.28} toneMapped={false} />
      </mesh>
      <pointLight color={CYAN} intensity={6.4} distance={14} decay={2} />
      <pointLight color={MAGENTA} intensity={2.8} distance={12} decay={2} position={[1.4, 0.6, -1.1]} />
    </group>
  );
}

function Links() {
  const filter = useLab((s) => s.filter);
  const geo = useMemo(() => {
    const positions: number[] = [];
    const colors: number[] = [];
    const core = new THREE.Color(CYAN);
    PROJECTS.forEach((project, i) => {
      const [x, y, z] = nodePosition(i);
      positions.push(0, 0, 0, x, y, z);
      const tip = new THREE.Color(PILLAR_COLOR[project.pillar]);
      colors.push(core.r, core.g, core.b, tip.r, tip.g, tip.b);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <lineSegments geometry={geo} raycast={() => null}>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={filter === "all" ? 0.22 : 0.1}
      />
    </lineSegments>
  );
}

function NodeShape({ shape }: { shape: NodeShape }) {
  if (shape === "torus") return <torusGeometry args={[0.13, 0.045, 10, 24]} />;
  if (shape === "box") return <boxGeometry args={[0.22, 0.22, 0.22]} />;
  if (shape === "icosa") return <icosahedronGeometry args={[0.17, 0]} />;
  if (shape === "tetra") return <tetrahedronGeometry args={[0.22, 0]} />;
  if (shape === "dodeca") return <dodecahedronGeometry args={[0.17, 0]} />;
  return <octahedronGeometry args={[0.17, 0]} />;
}

function NodeMesh({
  index,
  id,
  title,
  shape,
  pillar,
}: {
  index: number;
  id: string;
  title: string;
  shape: NodeShape;
  pillar: Pillar;
}) {
  const group = useRef<THREE.Group>(null);
  const scaleRef = useRef(1);
  const pos = useMemo(() => nodePosition(index), [index]);
  const selectedId = useLab((s) => s.selectedId);
  const hoveredId = useLab((s) => s.hoveredId);
  const filter = useLab((s) => s.filter);
  const select = useLab((s) => s.select);
  const hover = useLab((s) => s.hover);
  const releaseHover = useLab((s) => s.releaseHover);
  const dismissHint = useLab((s) => s.dismissHint);
  const active = selectedId === id || hoveredId === id;
  const dimmed = filter !== "all" && filter !== pillar;
  const tint = PILLAR_COLOR[pillar];

  useFrame((state, delta) => {
    if (!group.current) return;
    const d = Math.min(delta, 0.1);
    const target = dimmed ? 0.35 : active ? 1.28 : 1;
    scaleRef.current += (target - scaleRef.current) * (1 - Math.exp(-8 * d));
    const pulse = active ? 1 + Math.sin(state.clock.elapsedTime * 3.2) * 0.04 : 1;
    group.current.scale.setScalar(scaleRef.current * pulse);
    group.current.rotation.y += d * (active ? 0.8 : 0.25);
  });

  return (
    <group ref={group} position={pos}>
      <mesh raycast={() => null}>
        <NodeShape shape={shape} />
        <meshPhysicalMaterial
          color={dimmed ? DIM : ICE}
          emissive={tint}
          emissiveIntensity={active ? 1.55 : dimmed ? 0.08 : 0.7}
          roughness={0.22}
          metalness={0.7}
          clearcoat={0.6}
        />
      </mesh>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          hover(id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "grab";
          releaseHover(id);
        }}
        onClick={(e) => {
          e.stopPropagation();
          dismissHint();
          select(selectedId === id ? null : id);
        }}
      >
        <sphereGeometry args={[0.72, 10, 10]} />
        <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <torusGeometry args={[0.32, 0.012, 6, 40]} />
        <meshBasicMaterial
          color={tint}
          transparent
          opacity={active ? 0.95 : dimmed ? 0.12 : 0.55}
          toneMapped={false}
        />
      </mesh>
      <Html
        center
        sprite
        distanceFactor={7.2}
        occlude={false}
        pointerEvents="none"
        style={{ pointerEvents: "none", userSelect: "none" }}
      >
        <div
          className="font-mono text-[0.625rem] tracking-[0.14em] uppercase whitespace-nowrap"
          style={{
            color: tint,
            opacity: dimmed ? 0.2 : active ? 1 : 0.72,
            textShadow: "0 0 12px rgba(5,6,14,0.9)",
          }}
        >
          {title}
        </div>
      </Html>
    </group>
  );
}

function CameraRig() {
  const controls = useThree((s) => s.controls) as
    | (THREE.EventDispatcher & {
        target: THREE.Vector3;
        update: () => void;
        autoRotate: boolean;
      })
    | null;
  const selectedId = useLab((s) => s.selectedId);
  const reduced = useLab((s) => s.reducedMotion);
  const index = nodeIndex(selectedId);
  const camera = useThree((s) => s.camera);
  const lastAudio = useRef(0);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.1);
    if (!controls) return;
    if (index >= 0) {
      const [x, y, z] = nodePosition(index);
      _lookGoal.set(x * 0.28, y * 0.28, z * 0.28);
      controls.autoRotate = false;
    } else {
      _lookGoal.set(0, 0, 0);
      controls.autoRotate = !reduced;
    }
    controls.target.lerp(_lookGoal, 1 - Math.exp(-2.2 * d));
    controls.update();
    if (state.clock.elapsedTime - lastAudio.current > 0.08) {
      lastAudio.current = state.clock.elapsedTime;
      setLabMotion(camera.position.length(), Math.atan2(camera.position.x, camera.position.z));
    }
  });

  return null;
}

function FocusVoice() {
  const selectedId = useLab((s) => s.selectedId);
  const pillar = projectById(selectedId)?.pillar ?? null;
  useEffect(() => {
    setLabFocus(pillar);
  }, [pillar]);
  return null;
}

function Scene() {
  const reduced = useLab((s) => s.reducedMotion);

  return (
    <>
      <color attach="background" args={[VOID]} />
      <fog attach="fog" args={[VOID, 9, 28]} />
      <hemisphereLight args={[CYAN_SOFT, "#120816", 0.7]} />
      <directionalLight position={[6, 8, 4]} intensity={0.7} color={ICE} />
      <directionalLight position={[-5, -2, -4]} intensity={0.28} color={MAGENTA} />
      <StarField />
      <Links />
      <Core />
      <FocusVoice />
      {PROJECTS.map((project, i) => (
        <NodeMesh
          key={project.id}
          index={i}
          id={project.id}
          title={project.title}
          shape={project.shape}
          pillar={project.pillar}
        />
      ))}
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        autoRotate={!reduced}
        autoRotateSpeed={0.32}
        minDistance={4.8}
        maxDistance={14}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.8}
        onStart={() => useLab.getState().dismissHint()}
      />
      <CameraRig />
    </>
  );
}

export function LabCanvas() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return <div className="absolute inset-0 bg-bg" aria-hidden="true" />;
  return <LabCanvasGl />;
}

function LabCanvasGl() {
  return (
    <Canvas
      className="absolute inset-0"
      camera={{ position: [0, 0.55, 7.6], fov: 42, near: 0.1, far: 80 }}
      dpr={[1, 1.6]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(VOID, 1);
        document.body.style.cursor = "grab";
      }}
      onPointerMissed={() => {
        useLab.getState().select(null);
        useLab.getState().hover(null);
      }}
      style={{ touchAction: "none" }}
    >
      <Scene />
    </Canvas>
  );
}
