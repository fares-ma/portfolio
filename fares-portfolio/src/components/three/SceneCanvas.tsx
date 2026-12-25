"use client";

import { useRef, useSyncExternalStore } from "react";
import { Canvas, useFrame, type CanvasProps } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useInView } from "framer-motion";

interface SceneCanvasProps {
  label: string;
  camera: CanvasProps["camera"];
  /** For canvases behind or over content: they track the pointer over the whole page and take no clicks. */
  pagePointer?: boolean;
  /** For models that are mostly at rest: they draw only when something changes or calls `invalidate`. */
  onDemand?: boolean;
  children: React.ReactNode;
}

export const TOUCH_SCREEN = window.matchMedia("(pointer: coarse)").matches;

/** Phone screens are dense enough that the extra pixels only cost battery and frames. */
const MAX_DPR = TOUCH_SCREEN ? 1.5 : 1.75;

const SAMPLE_SECONDS = 3;
const SLOW_FPS = 28;
/** Longer than any real frame: the canvas was off screen or the tab was hidden. */
const GAP_SECONDS = 0.6;

let struggling = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Drops every canvas to one pixel per CSS pixel, once, if this device cannot keep up. */
function FrameWatch() {
  const sample = useRef({ time: 0, frames: 0 });

  useFrame((_, delta) => {
    if (struggling || !document.body.classList.contains("loaded")) return;
    const { current } = sample;
    if (delta < GAP_SECONDS) {
      current.time += delta;
      current.frames++;
      if (current.time < SAMPLE_SECONDS) return;
      if (current.frames / current.time < SLOW_FPS) {
        struggling = true;
        listeners.forEach((listener) => listener());
      }
    }
    current.time = 0;
    current.frames = 0;
  });

  return null;
}

/** Shared canvas: stops rendering off screen and lights every model in the same gold. */
export default function SceneCanvas({ label, camera, pagePointer, onDemand, children }: SceneCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapperRef, { margin: "80px" });
  const slow = useSyncExternalStore(subscribe, () => struggling);

  return (
    <div ref={wrapperRef} role="img" aria-label={label} className="absolute inset-0 [&_*]:touch-pan-y!">
      <Canvas
        camera={camera}
        dpr={slow ? 1 : [1, MAX_DPR]}
        frameloop={!inView ? "never" : onDemand ? "demand" : "always"}
        eventSource={pagePointer ? document.body : undefined}
        eventPrefix={pagePointer ? "client" : "offset"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={pagePointer ? { pointerEvents: "none" } : undefined}
      >
        <Environment resolution={128} frames={1}>
          <color attach="background" args={["#2b1518"]} />
          <Lightformer form="rect" intensity={3} color="#fff3dc" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={5} color="#ffb547" position={[-6, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 5, 1]} />
          <Lightformer form="rect" intensity={4} color="#ffd9a0" position={[6, 0, -1]} rotation-y={-Math.PI / 2} scale={[4, 5, 1]} />
          <Lightformer form="rect" intensity={1.2} color="#ffe8c4" position={[2, 2, 7]} rotation-y={Math.PI} scale={[1, 5, 1]} />
        </Environment>
        {!onDemand && <FrameWatch />}
        {children}
      </Canvas>
    </div>
  );
}
