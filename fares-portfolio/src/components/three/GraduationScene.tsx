"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import { MathUtils, type Group } from "three";
import SceneCanvas from "./SceneCanvas";
import { Book } from "./graduationModels";

const FLOOR = -2.3;
const LIGHT_HEIGHT = 4.4;
const LIGHT_ROWS = [-1, -6, -11, -16, -22, -30, -38];

interface SceneProps {
  /** 0 when the section pins, 1 when it lets go. */
  progress: MotionValue<number>;
}

/** The gold light lines of the hall in the hero video, carried on in 3D. Scrolling walks down it. */
function Hall({ progress }: SceneProps) {
  const groupRef = useRef<Group>(null);
  const side = useThree((state) => (state.viewport.aspect > 1 ? 6.2 : 2.6));

  useFrame(() => {
    groupRef.current?.position.setZ(MathUtils.lerp(-8, 14, progress.get()));
  });

  return (
    <group ref={groupRef}>
      {LIGHT_ROWS.flatMap((z) =>
        [-side, side].map((x) => (
          <group key={`${x}/${z}`} position={[x, FLOOR, z]}>
            <mesh position-y={LIGHT_HEIGHT / 2}>
              <boxGeometry args={[0.045, LIGHT_HEIGHT, 0.045]} />
              <meshBasicMaterial color="#d99a3a" transparent opacity={x < 0 ? 0.24 : 0.55} />
            </mesh>
            {/* Mirrored in the glossy floor */}
            <mesh position-y={-LIGHT_HEIGHT / 2 - 0.1}>
              <boxGeometry args={[0.06, LIGHT_HEIGHT, 0.045]} />
              <meshBasicMaterial color="#d99a3a" transparent opacity={0.1} />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
}

const BOOK_STARTS = 0.46;
const BOOK_ARRIVES = 0.7;

function ProjectBook({ progress }: SceneProps) {
  const groupRef = useRef<Group>(null);
  const viewport = useThree((state) => state.viewport);
  const wide = viewport.aspect > 1;

  useFrame(({ clock, pointer }) => {
    const group = groupRef.current;
    if (!group) return;
    const value = progress.get();
    const arrived = MathUtils.smoothstep(value, BOOK_STARTS, BOOK_ARRIVES);
    const settled = MathUtils.smoothstep(value, BOOK_ARRIVES, 1);
    group.visible = arrived > 0;
    group.scale.setScalar(wide ? 1.12 : 0.66);
    group.position.x = (wide ? 0.2 : 0) * viewport.width;
    group.position.y =
      MathUtils.lerp(-1, wide ? -0.1 : 0.05, arrived) * viewport.height + Math.sin(clock.elapsedTime * 0.9) * 0.04;
    group.rotation.set(
      MathUtils.lerp(-0.7, -0.06, arrived) - pointer.y * 0.08,
      MathUtils.lerp(-5.4, -0.5, arrived) + settled * 0.28 + pointer.x * 0.15,
      0.02
    );
  });

  return (
    <group ref={groupRef} visible={false}>
      <Book />
    </group>
  );
}

export default function GraduationScene({ progress }: SceneProps) {
  return (
    <SceneCanvas
      label="The bound graduation project book, in a dark hall lined with gold light"
      camera={{ position: [0, 0, 10], fov: 32 }}
      pagePointer
    >
      <directionalLight position={[3, 5, 6]} intensity={1.6} color="#fff0d8" />
      <Hall progress={progress} />
      <Sparkles count={70} scale={[11, 6, 5]} size={2.2} speed={0.35} color="#f0bd57" opacity={0.7} />
      <ProjectBook progress={progress} />
    </SceneCanvas>
  );
}
