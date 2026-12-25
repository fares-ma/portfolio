"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { MathUtils, Vector3, type Group, type PointLight } from "three";
import { capStops, placeCap, type CapPose, type CapStopId, type StopRect } from "@/lib/capStops";
import SceneCanvas from "./SceneCanvas";
import { createDust, DustPoints } from "./dust";
import { BOARD, Cap } from "./graduationModels";

const TURN = Math.PI * 2;
/** Frames between looks for stops that were added or removed. */
const RESCAN = 30;
/** Specks of dust for every cap width travelled. */
const DUST_DENSITY = 26;

const wrapAngle = (angle: number) => angle - TURN * Math.round(angle / TURN);

interface CapJourneyProps {
  /** The cap can be drawn from now on without holding the page up. */
  onReady?: () => void;
}

function Traveller({ onReady }: CapJourneyProps) {
  const groupRef = useRef<Group>(null);
  const bookRef = useRef<PointLight>(null);
  const [dust] = useState(createDust);
  const last = useRef(new Vector3());
  const frame = useRef(0);
  const elements = useRef<HTMLElement[]>([]);
  const lamp = useRef<HTMLElement>(null);
  const viewport = useThree((state) => state.viewport);
  const size = useThree((state) => state.size);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  // The cap first shows in the middle of a scroll, which would freeze if its shaders only compiled then.
  useEffect(() => {
    let cancelled = false;
    const report = () => {
      if (!cancelled) onReady?.();
    };
    gl.compileAsync(scene, camera).then(report, report);
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onReady]);

  useFrame((state, delta) => {
    const { pointer } = state;
    const group = groupRef.current;
    const book = bookRef.current;
    if (!group || !book) return;
    if (frame.current++ % RESCAN === 0) {
      elements.current = [...document.querySelectorAll<HTMLElement>("[data-cap-stop]")];
      lamp.current = document.querySelector<HTMLElement>("[data-cap-light]");
    }
    const step = Math.min(delta, 0.05);
    dust.update(step);

    const stops: StopRect[] = [];
    for (const element of elements.current) {
      const rect = element.getBoundingClientRect();
      // Stops meant for another screen size are display: none and measure 0.
      if (rect.width > 0) {
        const arrival = element.style.getPropertyValue("--arrival");
        stops.push({
          id: element.dataset.capStop as CapStopId,
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          width: rect.width,
          arrival: arrival ? Number(arrival) : undefined,
        });
      }
    }
    const place = placeCap(stops, size.height);
    if (!place) {
      group.visible = false;
      return;
    }

    const { from, to, mix } = place;
    const toPose: CapPose = capStops[to.id];
    const eased = MathUtils.smoothstep(mix, 0, 1);
    const unit = viewport.height / size.height;
    const width = MathUtils.lerp(from.width, to.width, eased);
    const scale = (width * unit) / BOARD;
    const time = state.clock.elapsedTime;

    const x = MathUtils.lerp(from.x, to.x, eased);
    const y = mix > 0 ? MathUtils.clamp(MathUtils.lerp(from.y, to.y, mix), -0.2 * size.height, size.height) : from.y;
    const sceneX = (x - size.width / 2) * unit;
    const sceneY = (size.height / 2 - y) * unit;
    // It turns once on every flight, towards the side it is heading for.
    const turn = toPose.glide ? 0 : eased * TURN * (to.x < from.x ? -1 : 1);
    const [fromX, fromY, fromZ] = capStops[from.id].rotation;
    const [toX, toY, toZ] = toPose.rotation;
    const targetX = MathUtils.lerp(fromX, toX, eased) - pointer.y * 0.1;
    const targetY = MathUtils.lerp(fromY, toY, eased) + turn + pointer.x * 0.2 + Math.sin(time * 0.6) * 0.06;
    const targetZ = MathUtils.lerp(fromZ, toZ, eased) + Math.sin(time * 0.75) * 0.03;

    // Hidden, there is nothing to ease from, so it waits right where it will appear.
    const wasVisible = group.visible;
    const ease = wasVisible ? 1 - Math.exp(-13 * step) : 1;
    group.visible = width > 6;
    group.position.x = MathUtils.lerp(group.position.x, sceneX, ease);
    group.position.y = MathUtils.lerp(group.position.y, sceneY + Math.sin(time * 0.9) * 0.05 * scale, ease);
    group.scale.setScalar(Math.max(0.001, MathUtils.lerp(group.scale.x, scale, ease)));
    group.rotation.x = MathUtils.lerp(group.rotation.x, targetX, ease);
    group.rotation.y += wrapAngle(targetY - group.rotation.y) * ease;
    group.rotation.z = MathUtils.lerp(group.rotation.z, targetZ, ease);

    const boardWidth = group.scale.x * BOARD;
    if (group.visible && wasVisible) {
      dust.shed(group.position, boardWidth, (last.current.distanceTo(group.position) / boardWidth) * DUST_DENSITY);
    }
    last.current.copy(group.position);

    // The open book in the video lights the cap from below as it glows up.
    const lampRect = lamp.current?.getBoundingClientRect();
    if (lamp.current && lampRect && lampRect.bottom > 0) {
      book.position.set((lampRect.left - size.width / 2) * unit, (size.height / 2 - lampRect.top) * unit, 0.9);
      book.intensity = Number(lamp.current.style.opacity) * 26;
    } else {
      book.intensity = 0;
    }
  });

  return (
    <>
      <directionalLight position={[3, 5, 6]} intensity={1.7} color="#fff0d8" />
      <pointLight ref={bookRef} intensity={0} decay={1.6} color="#ffbe5c" />
      <group ref={groupRef} visible={false}>
        <Cap />
        <Sparkles count={26} scale={[4.4, 3.2, 4.4]} size={2} speed={0.5} color="#f0bd57" opacity={0.8} />
      </group>
      <DustPoints dust={dust} />
    </>
  );
}

/** The graduation cap that travels down the page, from one `CapStop` to the next. */
export default function CapJourney({ onReady }: CapJourneyProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30">
      <SceneCanvas
        label="Graduation cap with the Arabic word for engineer lettered in gold"
        camera={{ position: [0, 0, 14], fov: 24 }}
        pagePointer
      >
        <Traveller onReady={onReady} />
      </SceneCanvas>
    </div>
  );
}
