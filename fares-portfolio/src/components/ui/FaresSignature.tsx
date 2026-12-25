"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/lib/motion";

interface FaresSignatureProps {
  onComplete?: () => void;
  className?: string;
}

interface Stroke {
  d: string;
  /** Writing time for its length: below 1 is quicker than the letters. */
  pace: number;
  /** Starts this fraction of its own time before the previous stroke ends. */
  overlap: number;
}

/** In writing order. Each is a single line, because a dash restarts wherever a path jumps. */
const STROKES: Stroke[] = [
  // "Fares" in cursive
  {
    d: "M 50 90 C 25 60, 35 30, 65 30 C 90 30, 80 80, 55 110 C 45 125, 60 120, 75 105 C 85 90, 95 90, 90 105 C 88 115, 98 115, 102 105 C 105 95, 115 95, 115 105 C 120 100, 125 100, 125 110 C 130 100, 140 90, 145 108",
    pace: 1,
    overlap: 0,
  },
  // "M" of Mohamed
  { d: "M 170 105 L 180 55 L 195 100 L 210 60 L 225 105", pace: 1, overlap: 0.1 },
  // "ohamed" in cursive, then the stem of its "d"
  {
    d: "M 225 105 C 235 90, 245 90, 245 105 C 250 80, 258 55, 262 55 C 265 55, 260 85, 265 105 C 272 95, 282 95, 280 105 C 278 112, 285 112, 288 105 C 292 95, 298 95, 298 105 C 302 95, 308 95, 308 105 C 312 100, 318 100, 318 108 C 322 100, 328 100, 328 108",
    pace: 1,
    overlap: 0,
  },
  { d: "M 328 108 L 332 65 C 332 65, 328 95, 335 105 C 342 110, 352 105, 360 95", pace: 1, overlap: 0 },
  // Underline swoops
  { d: "M 40 145 C 120 165, 240 155, 360 125", pace: 0.75, overlap: 0.1 },
  { d: "M 50 160 C 130 180, 230 170, 340 140", pace: 0.75, overlap: 0.7 },
];

const WRITING_SECONDS = 1.7;

/** Calls back once the browser has nothing more urgent to do. Returns the clean-up. */
function whenIdle(callback: () => void) {
  if (typeof requestIdleCallback === "undefined") {
    const timer = setTimeout(callback, 200);
    return () => clearTimeout(timer);
  }
  const handle = requestIdleCallback(callback, { timeout: 600 });
  return () => cancelIdleCallback(handle);
}

/** The signature, written in one unbroken movement of the pen. */
export default function FaresSignature({ onComplete, className = "" }: FaresSignatureProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    const paths = [...svgRef.current.querySelectorAll("path")];

    let end = 0;
    const times = paths.map((path, index) => {
      const { pace, overlap } = STROKES[index];
      const duration = path.getTotalLength() * pace;
      const start = Math.max(0, end - overlap * duration);
      end = start + duration;
      return { start, duration };
    });

    const pen = { at: 0 };
    const draw = () => {
      paths.forEach((path, index) => {
        const { start, duration } = times[index];
        const drawn = gsap.utils.clamp(0, 1, (pen.at * end - start) / duration);
        path.style.strokeDashoffset = `${1 - drawn}`;
        path.style.opacity = drawn > 0 ? "1" : "0";
      });
    };

    if (prefersReducedMotion()) {
      pen.at = 1;
      draw();
      onComplete?.();
      return;
    }

    draw();
    const writing = gsap.to(pen, {
      at: 1,
      duration: WRITING_SECONDS,
      ease: "sine.inOut",
      paused: true,
      onUpdate: draw,
      onComplete,
    });
    // The page is still starting up, and the pen would stutter.
    const cancel = whenIdle(() => writing.play());

    return () => {
      cancel();
      writing.kill();
    };
  }, [onComplete]);

  return (
    <svg
      ref={svgRef}
      className={`select-none overflow-visible ${className}`}
      viewBox="0 0 400 200"
      fill="none"
      stroke="#f0bd57"
      strokeWidth="2.5"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {STROKES.map(({ d }) => (
        <path key={d} d={d} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1} opacity={0} />
      ))}
    </svg>
  );
}
