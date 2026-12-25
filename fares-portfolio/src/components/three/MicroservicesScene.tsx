"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line, OrbitControls, RoundedBox } from "@react-three/drei";
import { AdditiveBlending, MathUtils, QuadraticBezierCurve3, Vector3, type Group } from "three";
import {
  systemLinks,
  systemNodes,
  type FlowStep,
  type SystemNode,
  type SystemNodeId,
} from "@/lib/architecture";
import SceneCanvas from "./SceneCanvas";
import { getGlowTexture } from "./glow";

const TRAVEL_SECONDS = 0.95;

const LABEL_HEIGHT: Record<SystemNode["kind"], number> = {
  client: 0.95,
  gateway: 1.05,
  service: 0.72,
  bus: 0.8,
  store: -0.72,
};

const nodeById = Object.fromEntries(systemNodes.map((node) => [node.id, node])) as Record<SystemNodeId, SystemNode>;

function createCurve(from: SystemNodeId, to: SystemNodeId) {
  const start = new Vector3(...nodeById[from].position);
  const end = new Vector3(...nodeById[to].position);
  const middle = start.clone().lerp(end, 0.5);
  // Calls between services arc over the deck; drops to a database stay straight.
  if (nodeById[from].kind !== "store" && nodeById[to].kind !== "store") middle.y += 0.9;
  return new QuadraticBezierCurve3(start, middle, end);
}

const links = systemLinks.map(([from, to]) => ({ from, to, points: createCurve(from, to).getPoints(32) }));

function NodeBody({ kind, lit }: { kind: SystemNode["kind"]; lit: boolean }) {
  const surface = <meshStandardMaterial color={lit ? "#8a5f22" : "#3a121e"} metalness={0.6} roughness={0.36} />;
  const light = (
    <meshStandardMaterial
      color={lit ? "#ffe2a3" : "#5c431c"}
      emissive={lit ? "#f0bd57" : "#8a5a18"}
      emissiveIntensity={lit ? 1.7 : 0.35}
    />
  );

  switch (kind) {
    case "client":
      return (
        <group rotation-y={0.5}>
          <RoundedBox args={[1.3, 0.9, 0.08]} radius={0.04} position={[0, 0.2, 0]}>{surface}</RoundedBox>
          <mesh position={[0, 0.2, 0.05]}>
            <planeGeometry args={[1.14, 0.74]} />
            {light}
          </mesh>
          <RoundedBox args={[1.3, 0.06, 0.8]} radius={0.03} position={[0, -0.28, 0.42]}>{surface}</RoundedBox>
        </group>
      );
    case "gateway":
      return (
        <>
          <RoundedBox args={[0.5, 1.4, 2.1]} radius={0.08} position={[0, 0.1, 0]}>{surface}</RoundedBox>
          {[-0.6, 0, 0.6].map((z) => (
            <mesh key={z} position={[0, 0.1, z]}>
              <boxGeometry args={[0.54, 0.9, 0.1]} />
              {light}
            </mesh>
          ))}
        </>
      );
    case "bus":
      return (
        <group rotation-x={Math.PI / 2}>
          <mesh>
            <cylinderGeometry args={[0.34, 0.34, 3.6, 40]} />
            {surface}
          </mesh>
          {[-1.45, -0.72, 0, 0.72, 1.45].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.38, 0.38, 0.1, 40]} />
              {light}
            </mesh>
          ))}
        </group>
      );
    case "store":
      return (
        <>
          {[-0.28, 0, 0.28].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.52, 0.52, 0.2, 40]} />
              {surface}
            </mesh>
          ))}
          {[-0.14, 0.14].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.48, 0.48, 0.08, 40]} />
              {light}
            </mesh>
          ))}
        </>
      );
    default:
      return (
        <>
          <RoundedBox args={[1.35, 0.5, 1.35]} radius={0.1}>{surface}</RoundedBox>
          <RoundedBox args={[0.7, 0.08, 0.7]} radius={0.03} position={[0, 0.27, 0]}>{light}</RoundedBox>
        </>
      );
  }
}

function Packet({ step, reducedMotion }: { step: FlowStep; reducedMotion: boolean }) {
  const groupRef = useRef<Group>(null);
  const elapsed = useRef(0);
  const curve = useMemo(() => createCurve(step.from, step.to), [step]);

  useFrame(({ invalidate }, delta) => {
    if (!groupRef.current) return;
    elapsed.current += Math.min(delta, 0.05);
    const time = reducedMotion ? 1 : Math.min(1, elapsed.current / TRAVEL_SECONDS);
    curve.getPoint(MathUtils.smootherstep(time, 0, 1), groupRef.current.position);
    if (time < 1) invalidate();
  });

  return (
    <group ref={groupRef} position={nodeById[step.from].position}>
      <mesh>
        <sphereGeometry args={[0.13, 20, 20]} />
        <meshBasicMaterial color="#fff6df" toneMapped={false} />
      </mesh>
      <sprite scale={1.7}>
        <spriteMaterial map={getGlowTexture()} color="#ffd27a" transparent blending={AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  );
}

interface MicroservicesSceneProps {
  steps: FlowStep[];
  /** Index of the running step; `steps.length` once the flow is done. */
  stepIndex: number;
  /** Changes on every replay, so the packet starts over. */
  runId: number;
  reducedMotion: boolean;
}

type LabelElements = Partial<Record<SystemNodeId, HTMLDivElement | null>>;

interface SystemProps extends MicroservicesSceneProps {
  labelsRef: React.RefObject<LabelElements>;
}

function System({ steps, stepIndex, runId, reducedMotion, labelsRef }: SystemProps) {
  const groupRef = useRef<Group>(null);
  const anchor = useRef(new Vector3());
  const viewport = useThree((state) => state.viewport);
  const scale = Math.min(1.08, viewport.width / 13.8);
  const current = steps[stepIndex];
  const started = steps.slice(0, stepIndex + 1);

  useFrame(({ camera, size }) => {
    if (!groupRef.current) return;
    for (const node of systemNodes) {
      const label = labelsRef.current[node.id];
      if (!label) continue;
      const point = anchor.current.set(...node.position);
      point.y += LABEL_HEIGHT[node.kind];
      // On a phone the bus and Ordering labels would sit on top of each other.
      if (node.kind === "bus" && scale < 0.6) point.y += 1.1;
      point.applyMatrix4(groupRef.current.matrixWorld).project(camera);
      const x = ((point.x + 1) / 2) * size.width;
      const y = ((1 - point.y) / 2) * size.height;
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      label.style.visibility = "visible";
    }
  });

  return (
    <group ref={groupRef} scale={scale} position={[0.25 * scale, 1.35 * scale, 0]}>
      <gridHelper args={[16, 32, "#4a3515", "#1c1712"]} position={[0, -2.55, 0.3]} />
      {links.map(({ from, to, points }) => {
        const lit = started.some(
          (step) => (step.from === from && step.to === to) || (step.from === to && step.to === from)
        );
        return (
          <Line
            key={`${from}-${to}`}
            points={points}
            color={lit ? "#f0bd57" : "#7a6f60"}
            lineWidth={lit ? 2.4 : 1.2}
            transparent
            opacity={lit ? 1 : 0.55}
          />
        );
      })}
      {systemNodes.map((node) => (
        <group key={node.id} position={node.position}>
          <NodeBody kind={node.kind} lit={started.some((step) => step.from === node.id || step.to === node.id)} />
        </group>
      ))}
      {current && <Packet key={`${runId}-${stepIndex}`} step={current} reducedMotion={reducedMotion} />}
    </group>
  );
}

/** Plain DOM over the canvas; `System` moves each label to its node on every frame. */
function Labels({ steps, stepIndex, labelsRef }: Pick<SystemProps, "steps" | "stepIndex" | "labelsRef">) {
  const current = steps[stepIndex];
  const started = steps.slice(0, stepIndex + 1);

  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
      {systemNodes.map((node) => {
        const lit = started.some((step) => step.from === node.id || step.to === node.id);
        const now = current?.from === node.id || current?.to === node.id;
        return (
          <div
            key={node.id}
            ref={(element) => {
              labelsRef.current[node.id] = element;
            }}
            className={`invisible absolute top-0 left-0 whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-[11px] leading-tight transition-colors duration-300 md:text-[13px] ${
              lit ? "bg-bg/85 text-accent" : "text-cream/70 max-md:hidden"
            } ${now ? "outline outline-1 outline-accent" : ""}`}
          >
            {node.label}
            {node.detail && <span className="text-cream/60 max-md:hidden"> {node.detail}</span>}
          </div>
        );
      })}
    </div>
  );
}

export default function MicroservicesScene(props: MicroservicesSceneProps) {
  const labelsRef = useRef<LabelElements>({});

  return (
    <>
      <SceneCanvas
        label="3D model of the e-commerce platform: a gateway, five services, a message bus and the databases below them"
        camera={{ position: [-3.5, 6.2, 12.5], fov: 34 }}
        onDemand
      >
        <System {...props} labelsRef={labelsRef} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={0.75}
          maxPolarAngle={1.35}
          minAzimuthAngle={-0.9}
          maxAzimuthAngle={0.75}
        />
      </SceneCanvas>
      <Labels steps={props.steps} stepIndex={props.stepIndex} labelsRef={labelsRef} />
    </>
  );
}
