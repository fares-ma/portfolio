"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { CanvasTexture, CatmullRomCurve3, DoubleSide, Euler, Matrix4, Quaternion, Shape, Vector3, type Group, type InstancedMesh } from "three";

/** Width of the cap's board. */
export const BOARD = 2.7;
const TOP = 0.05;
const DOWN = new Vector3(0, -1, 0);

type Draw = (context: CanvasRenderingContext2D, family: string) => void;

/** White artwork on black, for the gold foil's alpha map. The font only downloads once its text asks for it. */
function useFoil(fontVariable: string, sample: string, width: number, height: number, draw: Draw) {
  const [texture, setTexture] = useState<CanvasTexture>();

  useEffect(() => {
    let cancelled = false;
    let created: CanvasTexture | undefined;
    const family = getComputedStyle(document.documentElement).getPropertyValue(fontVariable) || "serif";
    const print = () => {
      if (cancelled) return;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.fillStyle = "#000";
      context.fillRect(0, 0, width, height);
      context.fillStyle = "#fff";
      context.textAlign = "center";
      context.textBaseline = "middle";
      draw(context, family);
      created = new CanvasTexture(canvas);
      created.anisotropy = 8;
      setTexture(created);
    };
    document.fonts.load(`700 100px ${family}`, sample).then(print, print);
    return () => {
      cancelled = true;
      created?.dispose();
    };
  }, [fontVariable, sample, width, height, draw]);

  return texture;
}

/** "Engineer", as it is lettered on the real cap. */
const ENGINEER = "مهندس";

const drawLettering: Draw = (context, family) => {
  context.font = `700 300px ${family}`;
  context.direction = "rtl";
  context.fillText(ENGINEER, 512, 256);
};

const drawCover: Draw = (context, family) => {
  context.fillRect(402, 250, 220, 220);
  context.fillStyle = "#000";
  context.font = `700 96px ${family}`;
  context.fillText("IES", 512, 366);
  context.fillStyle = "#fff";
  context.font = `700 112px ${family}`;
  ["Intelligent", "Employment", "System"].forEach((word, line) => context.fillText(word, 512, 640 + line * 130));
  context.fillRect(452, 1040, 120, 6);
  context.font = `700 52px ${family}`;
  context.fillText("Graduation project", 512, 1122);
  context.fillText("2026", 512, 1194);
};

function Foil({ map, size, glow = 0.35 }: { map: CanvasTexture; size: [number, number]; glow?: number }) {
  return (
    <mesh>
      <planeGeometry args={size} />
      <meshStandardMaterial
        color="#f0bd57"
        emissive="#c98a22"
        emissiveIntensity={glow}
        alphaMap={map}
        transparent
        depthWrite={false}
        metalness={0.75}
        roughness={0.3}
      />
    </mesh>
  );
}

const cloth = <meshPhysicalMaterial color="#08080a" roughness={0.85} sheen={0.25} sheenRoughness={0.6} sheenColor="#7a2a3c" envMapIntensity={0.45} side={DoubleSide} />;
const gold = <meshStandardMaterial color="#e2ae4a" metalness={0.95} roughness={0.28} />;

const STRANDS = 46;

const strandMatrices = Array.from({ length: STRANDS }, (_, i) => {
  const angle = i * 2.4;
  const radius = 0.075 * Math.sqrt(i / STRANDS);
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  const length = 0.72 + ((i * 0.37) % 1) * 0.07;
  return new Matrix4().compose(
    new Vector3(x * 1.25, -0.55 - length / 2, z * 1.25),
    new Quaternion().setFromEuler(new Euler(z * 1.2, 0, -x * 1.2)),
    new Vector3(1, length, 1)
  );
});

function placeStrands(mesh: InstancedMesh | null) {
  if (!mesh) return;
  strandMatrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}

function Tassel() {
  const pivotRef = useRef<Group>(null);
  const swing = useRef({
    direction: DOWN.clone(),
    velocity: new Vector3(),
    target: new Vector3(),
    inverse: new Matrix4(),
    rotation: new Quaternion(),
  });

  // A pendulum: gravity in the cap's own space, chased by a loose spring.
  useFrame((_, delta) => {
    const pivot = pivotRef.current;
    if (!pivot?.parent) return;
    const { direction, velocity, target, inverse, rotation } = swing.current;
    const step = Math.min(delta, 0.033);
    target.copy(DOWN).transformDirection(inverse.copy(pivot.parent.matrixWorld).invert());
    // The board is in the way when the cap leans back over its tassel.
    if (target.y > -0.12) target.setY(-0.12).normalize();
    velocity.addScaledVector(target.sub(direction), 46 * step).multiplyScalar(Math.exp(-2.6 * step));
    direction.addScaledVector(velocity, step).normalize();
    pivot.quaternion.copy(rotation.setFromUnitVectors(DOWN, direction));
  });

  return (
    <group ref={pivotRef} position={[-BOARD / 2 - 0.03, TOP, BOARD * 0.18]}>
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.4, 10]} />
        {gold}
      </mesh>
      <mesh position={[0, -0.44, 0]}>
        <sphereGeometry args={[0.085, 20, 16]} />
        {gold}
      </mesh>
      <mesh position={[0, -0.52, 0]}>
        <cylinderGeometry args={[0.075, 0.085, 0.08, 20]} />
        {gold}
      </mesh>
      <instancedMesh ref={placeStrands} args={[undefined, undefined, STRANDS]}>
        <cylinderGeometry args={[0.011, 0.013, 1, 5]} />
        <meshStandardMaterial color="#c9983c" metalness={0.45} roughness={0.5} />
      </instancedMesh>
    </group>
  );
}

export function Cap() {
  const lettering = useFoil("--font-aref-ruqaa", ENGINEER, 1024, 512, drawLettering);
  const cord = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(0, TOP + 0.05, 0),
        new Vector3(-0.4, TOP + 0.03, 0.02),
        new Vector3(-0.95, TOP + 0.025, 0.24),
        new Vector3(-BOARD / 2 - 0.03, TOP + 0.02, BOARD * 0.18),
      ]),
    []
  );

  return (
    <>
      <RoundedBox args={[BOARD, 0.09, BOARD]} radius={0.03} smoothness={3}>
        {cloth}
      </RoundedBox>
      {/* Piping round the edge of the board */}
      {[0, 1, 2, 3].map((side) => (
        <group key={side} rotation-y={(side * Math.PI) / 2}>
          <mesh position={[0, 0, BOARD / 2]} rotation-z={Math.PI / 2}>
            <capsuleGeometry args={[0.018, BOARD - 0.06, 4, 8]} />
            {gold}
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.42, 0]}>
        <cylinderGeometry args={[0.98, 1.06, 0.76, 64, 1, true]} />
        {cloth}
      </mesh>
      <mesh position={[0, -0.78, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.06, 0.022, 10, 64]} />
        {gold}
      </mesh>
      {lettering && (
        <group position={[0.1, TOP + 0.004, 0.42]} rotation-x={-Math.PI / 2}>
          <Foil map={lettering} size={[2.5, 1.25]} />
        </group>
      )}
      <mesh position={[0, TOP + 0.03, 0]}>
        <cylinderGeometry args={[0.09, 0.1, 0.06, 24]} />
        {gold}
      </mesh>
      <mesh>
        <tubeGeometry args={[cord, 40, 0.02, 8]} />
        {gold}
      </mesh>
      <Tassel />
    </>
  );
}

const COVER_WIDTH = 2.05;
const COVER_HEIGHT = 2.85;
const BOOK_DEPTH = 0.3;

const cornerShape = new Shape();
cornerShape.moveTo(0, 0);
cornerShape.lineTo(0.3, 0);
cornerShape.quadraticCurveTo(0.12, 0.12, 0, 0.3);
cornerShape.closePath();

/** The bound graduation project: black boards, gold corners and a gold foil title. */
export function Book() {
  const title = useFoil("--font-space-grotesk", "Intelligent Employment System", 1024, 1424, drawCover);
  const face = BOOK_DEPTH / 2 + 0.05;

  return (
    <>
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          args={[COVER_WIDTH, COVER_HEIGHT, 0.05]}
          radius={0.02}
          smoothness={3}
          position={[0, 0, side * (BOOK_DEPTH / 2 + 0.02)]}
        >
          {cloth}
        </RoundedBox>
      ))}
      <RoundedBox args={[0.07, COVER_HEIGHT, BOOK_DEPTH + 0.09]} radius={0.03} smoothness={3} position={[-COVER_WIDTH / 2, 0, 0]}>
        {cloth}
      </RoundedBox>
      <mesh position={[-0.03, 0, 0]}>
        <boxGeometry args={[COVER_WIDTH - 0.1, COVER_HEIGHT - 0.12, BOOK_DEPTH]} />
        <meshStandardMaterial color="#e9dfc8" roughness={0.9} />
      </mesh>
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((y) => (
          <mesh
            key={`${x}${y}`}
            position={[(x * COVER_WIDTH) / 2, (y * COVER_HEIGHT) / 2, face - 0.015]}
            scale={[-x, -y, 1]}
          >
            <extrudeGeometry args={[cornerShape, { depth: 0.02, bevelEnabled: false }]} />
            <meshStandardMaterial color="#e2ae4a" emissive="#b87c1e" emissiveIntensity={0.55} metalness={0.7} roughness={0.35} side={DoubleSide} />
          </mesh>
        ))
      )}
      {title && (
        <group position={[0, 0, face]}>
          <Foil map={title} size={[COVER_WIDTH, COVER_HEIGHT]} glow={0.8} />
        </group>
      )}
    </>
  );
}
