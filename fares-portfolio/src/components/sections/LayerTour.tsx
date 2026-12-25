"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import CapStop from "@/components/ui/CapStop";
import { architectureLayers } from "@/lib/architecture";
import { useReducedMotion } from "@/lib/motion";
import { useWebGLSupport } from "@/lib/webgl";

const CleanArchitectureScene = dynamic(() => import("@/components/three/scenes").then((scenes) => scenes.CleanArchitectureScene), { ssr: false });

const LAYERS_START = 0.3;
const LAYER_LENGTH = 0.15;

const TITLE = "How I structure a backend, from the outside in";

function ScrollTour() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeLayer, setActiveLayer] = useState(0);
  const webgl = useWebGLSupport();
  const nearby = useInView(containerRef, { margin: "1200px", once: true });
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const listOpacity = useTransform(scrollYProgress, [0, 0.2, 0.3, 0.9, 0.95, 1], [0, 0, 1, 1, 0, 0]);
  const listX = useTransform(scrollYProgress, [0, 0.18, 0.3, 0.9, 0.95, 1], [-60, -60, 0, 0, -60, -60]);
  const titleScale = useTransform(scrollYProgress, [0, 0.16, 1], [1, 1.25, 1.25]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.1, 0.17, 1], [1, 1, 0, 0]);
  /** The core's light fills the screen as the camera dives into it. */
  const flash = useTransform(scrollYProgress, [0, 0.93, 1], [0, 0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const index = Math.floor((value - LAYERS_START) / LAYER_LENGTH);
    setActiveLayer(Math.min(Math.max(index, 0), architectureLayers.length - 1));
  });

  return (
    <div ref={containerRef} className="relative h-[460svh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-[radial-gradient(ellipse_at_62%_45%,var(--color-wine-600)_0%,var(--color-wine-900)_42%,var(--color-bg)_72%)]">
        {webgl && nearby && (
          <div className="pointer-events-none absolute inset-0">
            <CleanArchitectureScene progress={scrollYProgress} activeLayer={activeLayer} />
          </div>
        )}

        <motion.div
          className="absolute inset-x-[5%] bottom-[9svh] text-center"
          style={{ scale: titleScale, opacity: titleOpacity }}
        >
          <h2 className="mx-auto max-w-4xl font-heading text-4xl leading-[1.02] font-bold tracking-tight text-balance text-cream md:text-6xl">
            {TITLE}
          </h2>
        </motion.div>

        <motion.ol
          className="absolute inset-x-[5%] bottom-[5svh] flex flex-col gap-2 md:top-1/2 md:right-auto md:bottom-auto md:left-[4%] md:w-[36%] md:-translate-y-1/2 md:gap-5"
          style={{ opacity: listOpacity, x: listX }}
        >
          {architectureLayers.map((layer, index) => {
            const active = index === activeLayer;
            return (
              <li key={layer.id}>
                <h3
                  className={`font-heading text-2xl font-bold tracking-tight transition-colors duration-300 md:text-4xl lg:text-5xl ${
                    active ? "text-cream" : "text-cream/45"
                  }`}
                >
                  {layer.name}
                </h3>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                    active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-md pt-2 text-base text-cream/80 md:text-lg">{layer.summary}</p>
                    <p className="pt-2 pb-1 font-mono text-xs text-accent md:text-sm">{layer.tech}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </motion.ol>

        <motion.div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#ffe7b0,#f0bd57_45%,#7a5010)]"
          style={{ opacity: flash }}
        />
        <CapStop id="tour" className="absolute top-[11svh] left-[5%] w-16 md:top-[10svh] md:left-[4%] md:w-32" />
      </div>
    </div>
  );
}

/** Clean Architecture as a model that opens layer by layer, or as a plain list where it can't be shown. */
export default function LayerTour() {
  const reducedMotion = useReducedMotion();
  const webgl = useWebGLSupport();

  if (webgl !== false && !reducedMotion) return <ScrollTour />;

  return (
    <div className="px-[5%] pt-24 sm:px-[3%]">
      <h2 className="max-w-3xl font-heading text-4xl font-bold tracking-tight text-balance md:text-6xl">{TITLE}</h2>
      <ol className="mt-12 grid gap-10 md:grid-cols-2 xl:grid-cols-4">
        {architectureLayers.map((layer) => (
          <li key={layer.id} className="border-t border-accent/50 pt-5">
            <h3 className="font-heading text-2xl font-bold md:text-3xl">{layer.name}</h3>
            <p className="mt-3 text-base text-cream/80">{layer.summary}</p>
            <p className="mt-3 font-mono text-sm text-accent">{layer.tech}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
