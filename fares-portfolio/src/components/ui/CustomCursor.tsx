"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";

const FINE_POINTER = "(pointer: fine)";

function subscribeToPointer(onChange: () => void) {
  const mediaQuery = window.matchMedia(FINE_POINTER);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

const MAX_GRAINS = 160;
/** Pixels of movement for each new grain. */
const SPACING = 9;
const COLORS = ["#fff0c9", "#f0bd57", "#c98a22"];

interface Grain {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  size: number;
  color: string;
  age: number;
  life: number;
}

/** Gold dust shed along the pointer's path. Nothing is drawn, or scheduled, while no grain is alive. */
function GoldDust() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let grains: Grain[] = [];
    let last: { x: number; y: number } | undefined;
    let frame = 0;
    let previous = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      context.globalCompositeOperation = "lighter";
      grains = grains.filter((grain) => (grain.age += delta) < grain.life);
      for (const grain of grains) {
        grain.velocityY += 26 * delta;
        grain.velocityX *= 1 - 1.6 * delta;
        grain.x += grain.velocityX * delta;
        grain.y += grain.velocityY * delta;
        const left = 1 - grain.age / grain.life;
        context.fillStyle = grain.color;
        context.globalAlpha = left * 0.14;
        context.beginPath();
        context.arc(grain.x, grain.y, grain.size * 4, 0, Math.PI * 2);
        context.fill();
        // Grains glint as they turn in the light.
        context.globalAlpha = left * (0.55 + 0.45 * Math.sin(grain.age * 14 + grain.size * 9));
        context.beginPath();
        context.arc(grain.x, grain.y, grain.size * (0.4 + left * 0.6), 0, Math.PI * 2);
        context.fill();
      }
      frame = grains.length ? requestAnimationFrame(draw) : 0;
      if (!frame) context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const shed = (x: number, y: number) => {
      if (!last) {
        last = { x, y };
        return;
      }
      const distance = Math.hypot(x - last.x, y - last.y);
      const count = Math.min(10, Math.floor(distance / SPACING));
      if (!count) return;
      for (let i = 0; i < count && grains.length < MAX_GRAINS; i++) {
        const along = (i + Math.random()) / count;
        grains.push({
          x: last.x + (x - last.x) * along + (Math.random() - 0.5) * 7,
          y: last.y + (y - last.y) * along + (Math.random() - 0.5) * 7,
          velocityX: (x - last.x) * 0.5 + (Math.random() - 0.5) * 26,
          velocityY: (y - last.y) * 0.5 + (Math.random() - 0.5) * 26,
          size: 0.5 + Math.random() * 1.3,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          age: 0,
          life: 0.5 + Math.random() * 0.8,
        });
      }
      last = { x, y };
      if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    const onMouse = (event: MouseEvent) => shed(event.clientX, event.clientY);
    const onTouch = (event: TouchEvent) => shed(event.touches[0].clientX, event.touches[0].clientY);
    const onTouchEnd = () => {
      last = undefined;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouse);
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9998] h-full w-full" />;
}

function Pointer() {
  const [isHovering, setIsHovering] = useState(false);
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const x = useSpring(mouseX, { stiffness: 1000, damping: 40 });
  const y = useSpring(mouseY, { stiffness: 1000, damping: 40 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
    };
    const handleMouseOver = (event: MouseEvent) => {
      setIsHovering(event.target instanceof Element && event.target.closest("a, button, [data-cursor='pointer']") !== null);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseover", handleMouseOver);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, [mouseX, mouseY]);

  return (
    <motion.div
      className="pointer-events-none fixed top-0 left-0 z-[9999] h-2.5 w-2.5 rounded-full bg-[#ffe2a3] shadow-[0_0_10px_#f0bd57]"
      style={{ x, y, translateX: "-50%", translateY: "-50%" }}
      animate={{ scale: isHovering ? 1.9 : 1 }}
      transition={{ duration: 0.15 }}
    />
  );
}

/** A gold point in place of the system cursor, trailing light gold dust. */
export default function CustomCursor() {
  const reducedMotion = useReducedMotion();
  const hasMouse = useSyncExternalStore(
    subscribeToPointer,
    () => window.matchMedia(FINE_POINTER).matches,
    () => false
  );

  return (
    <>
      {!reducedMotion && <GoldDust />}
      {hasMouse && <Pointer />}
    </>
  );
}
