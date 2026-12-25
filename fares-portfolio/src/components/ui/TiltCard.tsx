"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";

const MAX_TILT = 7;
const SPRING = { stiffness: 180, damping: 22 };

interface TiltCardProps {
  className?: string;
  children: React.ReactNode;
}

/** Leans towards the mouse, with a highlight that follows it. Touch leaves it flat. */
export default function TiltCard({ className = "", children }: TiltCardProps) {
  const reducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const hover = useMotionValue(0);

  const rotateX = useSpring(useTransform(pointerY, [0, 1], [MAX_TILT, -MAX_TILT]), SPRING);
  const rotateY = useSpring(useTransform(pointerX, [0, 1], [-MAX_TILT, MAX_TILT]), SPRING);
  const glareOpacity = useSpring(hover, SPRING);
  const glareX = useTransform(pointerX, (value) => value * 100);
  const glareY = useTransform(pointerY, (value) => value * 100);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,221,150,0.24), transparent 55%)`;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || reducedMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - bounds.left) / bounds.width);
    pointerY.set((event.clientY - bounds.top) / bounds.height);
    hover.set(1);
  };

  const handlePointerLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
    hover.set(0);
  };

  return (
    <div className="[perspective:1100px]" onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
      <motion.div className={className} style={{ rotateX, rotateY }}>
        {children}
        <motion.div className="absolute inset-0 pointer-events-none" style={{ background: glare, opacity: glareOpacity }} />
      </motion.div>
    </div>
  );
}
