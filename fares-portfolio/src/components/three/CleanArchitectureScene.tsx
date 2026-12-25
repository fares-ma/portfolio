"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  LatheGeometry,
  MathUtils,
  Object3D,
  RingGeometry,
  Vector2,
  Vector3,
  type Group,
  type InstancedMesh,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
} from "three";
import SceneCanvas, { TOUCH_SCREEN } from "./SceneCanvas";
import { getGlowTexture } from "./glow";

const OPENING = MathUtils.degToRad(112);
/** A phone draws the shells small enough that the coarser curve is less than a pixel off. */
const ARC_STEPS = TOUCH_SCREEN ? 40 : 72;
const TURN_STEPS = TOUCH_SCREEN ? 64 : 128;

/** Outermost first, matching `architectureLayers`. Bodies lean violet: the amber lights turn a plain wine metal red. */
const SHELLS = [
  { inner: 1.72, outer: 2.1, body: "#43203a", cap: "#741d33", offset: [-2.1, -0.15, -1.2] },
  { inner: 1.22, outer: 1.6, body: "#74463e", cap: "#c4662c", offset: [-0.25, 0, 0] },
  { inner: 0.74, outer: 1.1, body: "#a87d35", cap: "#eeb045", offset: [1.35, 0.15, 0.9] },
] as const;
const CORE_OFFSET = [2.5, 0.25, 1.6] as const;

/** Scroll positions: openings lined up, layers apart, dive into the core. */
const OPENED = 0.14;
const APART = 0.3;
const DIVE = 0.9;

const closedTurn = (index: number) => Math.PI * (index % 2 ? -1.1 : 1.1) - index * 0.5;

function shellProfile(inner: number, outer: number) {
  const points: Vector2[] = [];
  for (let i = 0; i <= ARC_STEPS; i++) {
    const angle = -Math.PI / 2 + (i / ARC_STEPS) * Math.PI;
    points.push(new Vector2(Math.max(0, Math.cos(angle) * outer), Math.sin(angle) * outer));
  }
  for (let i = ARC_STEPS; i >= 0; i--) {
    const angle = -Math.PI / 2 + (i / ARC_STEPS) * Math.PI;
    points.push(new Vector2(Math.max(0, Math.cos(angle) * inner), Math.sin(angle) * inner));
  }
  return points;
}

/** The cut face of a shell. Vertex colours light its inner edge and let the outer one fall off. */
function createCapGeometry(inner: number, outer: number) {
  const geometry = new RingGeometry(inner, outer, ARC_STEPS, 1, -Math.PI / 2, Math.PI);
  const position = geometry.getAttribute("position");
  const colors: number[] = [];
  for (let i = 0; i < position.count; i++) {
    const radius = Math.hypot(position.getX(i), position.getY(i));
    const shade = MathUtils.mapLinear(radius, inner, outer, 1, 0.14);
    colors.push(shade, shade, shade);
  }
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return geometry;
}

interface SceneProps {
  /** 0 when the tour pins, 1 when it lets go. */
  progress: MotionValue<number>;
  activeLayer: number;
}

interface LayerProps {
  active: boolean;
  /** 0 assembled, 1 pulled apart. */
  exploded: React.RefObject<number>;
}

function Shell({ index, active, exploded, progress }: LayerProps & Pick<SceneProps, "progress"> & { index: number }) {
  const { inner, outer, body, cap, offset } = SHELLS[index];
  const groupRef = useRef<Group>(null);
  const capRefs = useRef<(MeshBasicMaterial | null)[]>([]);
  const capColor = useRef(new Color());

  const { bodyGeometry, capGeometry, outline } = useMemo(() => {
    const profile = shellProfile(inner, outer);
    return {
      bodyGeometry: new LatheGeometry(profile, TURN_STEPS, OPENING / 2, Math.PI * 2 - OPENING),
      capGeometry: createCapGeometry(inner, outer),
      outline: [...profile, profile[0]].map((point) => new Vector3(point.x, point.y, 0)),
    };
  }, [inner, outer]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const step = Math.min(delta, 0.05);
    const amount = exploded.current;
    group.position.set(offset[0] * amount, offset[1] * amount, offset[2] * amount);

    // Shells start closed and turned against each other, then line their openings up.
    group.rotation.y = closedTurn(index) * (1 - MathUtils.smoothstep(progress.get(), 0, OPENED - index * 0.02));

    const brightness = MathUtils.lerp(0.75, active ? 1.6 : 0.3, amount);
    capColor.current.set(cap).multiplyScalar(brightness);
    for (const material of capRefs.current) material?.color.lerp(capColor.current, 1 - Math.exp(-6 * step));
  });

  return (
    <group ref={groupRef} rotation-y={closedTurn(index)}>
      <mesh geometry={bodyGeometry}>
        <meshStandardMaterial color={body} metalness={0.85} roughness={0.46} envMapIntensity={0.6} side={DoubleSide} />
      </mesh>
      {[OPENING / 2, -OPENING / 2].map((phi, side) => (
        <group key={phi} rotation-y={phi - Math.PI / 2}>
          <mesh geometry={capGeometry}>
            <meshBasicMaterial
              ref={(material) => {
                capRefs.current[side] = material;
              }}
              color={cap}
              vertexColors
              toneMapped={false}
              side={DoubleSide}
            />
          </mesh>
          <Line points={outline} color="#ffe3ad" lineWidth={1} transparent opacity={0.55} />
        </group>
      ))}
      {index === 0 && <Endpoints radius={outer} />}
    </group>
  );
}

const ENDPOINT_COUNT = 420;

/** Studs over the outer shell: the endpoints it exposes. */
function Endpoints({ radius }: { radius: number }) {
  const meshRef = useRef<InstancedMesh>(null);

  const positions = useMemo(() => {
    const result: Vector3[] = [];
    for (let i = 0; i < ENDPOINT_COUNT; i++) {
      const y = 1 - (i / (ENDPOINT_COUNT - 1)) * 2;
      const phi = i * Math.PI * (3 - Math.sqrt(5));
      const ring = Math.sqrt(1 - y * y);
      const point = new Vector3(Math.sin(phi) * ring, y, Math.cos(phi) * ring);
      const fromOpening = Math.abs(Math.atan2(point.x, point.z));
      if (fromOpening > OPENING / 2 + 0.08 && Math.abs(y) < 0.94) result.push(point.multiplyScalar(radius));
    }
    return result;
  }, [radius]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new Object3D();
    positions.forEach((position, i) => {
      dummy.position.copy(position);
      dummy.lookAt(0, 0, 0);
      dummy.scale.setScalar(i % 7 === 0 ? 1.5 : 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, positions.length]}>
      <boxGeometry args={[0.055, 0.055, 0.03]} />
      <meshStandardMaterial color="#6b4a1c" emissive="#f0b040" emissiveIntensity={0.7} metalness={0.4} roughness={0.4} />
    </instancedMesh>
  );
}

function Core({ active, exploded }: LayerProps) {
  const groupRef = useRef<Group>(null);
  const solidRef = useRef<MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group || !solidRef.current) return;
    const step = Math.min(delta, 0.05);
    const amount = exploded.current;
    group.position.set(CORE_OFFSET[0] * amount, CORE_OFFSET[1] * amount, CORE_OFFSET[2] * amount);
    group.rotation.y += step * 0.35;
    group.rotation.x += step * 0.12;
    const glow = MathUtils.lerp(1.5, active ? 2 : 0.7, amount);
    solidRef.current.emissiveIntensity = MathUtils.damp(solidRef.current.emissiveIntensity, glow, 6, step);
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[0.46, 0]} />
        <meshStandardMaterial ref={solidRef} color="#ffd98a" emissive="#f0b040" emissiveIntensity={1.5} roughness={0.25} flatShading />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.6, 1]} />
        <meshBasicMaterial color="#fff3d6" wireframe transparent opacity={0.28} />
      </mesh>
      <sprite scale={3.4}>
        <spriteMaterial map={getGlowTexture()} color="#f0b040" transparent opacity={0.5} blending={AdditiveBlending} depthWrite={false} />
      </sprite>
      <pointLight color="#ffd98a" intensity={14} distance={7} decay={1.8} />
    </group>
  );
}

const REQUEST_COUNT = 16;
const REQUEST_RANGE = 3.6;

/** Requests fly in through the opening, touch the core and leave again. */
function Requests({ exploded }: { exploded: React.RefObject<number> }) {
  const meshRef = useRef<InstancedMesh>(null);
  const dummyRef = useRef(new Object3D());
  const paths = useMemo(
    () =>
      Array.from({ length: REQUEST_COUNT }, (_, i) => {
        const spread = (((i * 0.618) % 1) - 0.5) * OPENING * 0.72;
        const lift = (((i * 0.377) % 1) - 0.5) * 0.9;
        const direction = new Vector3(Math.sin(spread), lift, Math.cos(spread)).normalize();
        return { direction, phase: (i * 0.271) % 1, speed: 0.1 + ((i * 0.193) % 1) * 0.08 };
      }),
    []
  );

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = dummyRef.current;
    const visibility = 1 - Math.min(1, exploded.current * 2.5);
    paths.forEach(({ direction, phase, speed }, i) => {
      const time = (clock.elapsedTime * speed + phase) % 1;
      const inward = 1 - Math.abs(time * 2 - 1);
      const distance = MathUtils.lerp(REQUEST_RANGE, 0.62, Math.sin((inward * Math.PI) / 2));
      const size = Math.min(1, (REQUEST_RANGE - distance) * 1.4) * visibility;
      dummy.position.copy(direction).multiplyScalar(distance);
      dummy.lookAt(0, 0, 0);
      dummy.scale.set(size, size, size * 7);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, REQUEST_COUNT]} frustumCulled={false}>
      <sphereGeometry args={[0.014, 8, 8]} />
      <meshBasicMaterial color="#fff3d6" transparent opacity={0.9} toneMapped={false} />
    </instancedMesh>
  );
}

function Model({ progress, activeLayer }: SceneProps) {
  const rigRef = useRef<Group>(null);
  const core = useRef(new Vector3());
  const exploded = useRef(0);
  const viewport = useThree((state) => state.viewport);
  const wide = viewport.aspect > 1;

  useFrame(({ pointer, clock }, delta) => {
    const rig = rigRef.current;
    if (!rig) return;
    const step = Math.min(delta, 0.05);
    const amount = MathUtils.smoothstep(progress.get(), OPENED, APART);
    const dive = MathUtils.smoothstep(progress.get(), DIVE, 1) ** 2;
    exploded.current = amount;

    const restScale = wide ? 0.9 : Math.min(0.78, viewport.width / 5);
    const openScale = wide ? Math.min(0.92, viewport.width / 12.5) : viewport.width / 8.4;
    const scale = MathUtils.lerp(MathUtils.lerp(restScale, openScale, amount), 9, dive);
    rig.scale.setScalar(scale);
    rig.position.x = MathUtils.lerp(0, wide ? viewport.width * 0.15 : 0, amount);
    rig.position.y = MathUtils.lerp(viewport.height * (wide ? 0.07 : 0.12), wide ? 0 : viewport.height * 0.2, amount);

    const idle = Math.sin(clock.elapsedTime * 0.35) * 0.09;
    const turn = MathUtils.lerp(wide ? 0.42 : 0.3, -0.28, amount);
    rig.rotation.y = MathUtils.damp(rig.rotation.y, turn + idle + pointer.x * 0.28, 4, step);
    rig.rotation.x = MathUtils.damp(rig.rotation.x, 0.26 - pointer.y * 0.14, 4, step);

    // The core slides to the middle of the screen as it grows past it.
    core.current.set(...CORE_OFFSET).multiplyScalar(scale).applyEuler(rig.rotation).negate();
    rig.position.setZ(0).lerp(core.current, Math.sqrt(dive));
  });

  return (
    <group ref={rigRef} rotation={[0.26, 0.42, 0]}>
      {SHELLS.map((shell, index) => (
        <Shell key={shell.outer} index={index} active={activeLayer === index} exploded={exploded} progress={progress} />
      ))}
      <Core active={activeLayer === SHELLS.length} exploded={exploded} />
      <Requests exploded={exploded} />
    </group>
  );
}

export default function CleanArchitectureScene(props: SceneProps) {
  return (
    <SceneCanvas
      label="3D model of Clean Architecture: API, infrastructure and application shells cut open around a glowing domain core"
      camera={{ position: [0, 0, 8], fov: 38 }}
      pagePointer
    >
      <Model {...props} />
    </SceneCanvas>
  );
}
