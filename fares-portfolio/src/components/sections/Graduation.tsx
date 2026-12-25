"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import CapStop from "@/components/ui/CapStop";
import { useReducedMotion } from "@/lib/motion";
import { useWebGLSupport } from "@/lib/webgl";

const GraduationScene = dynamic(() => import("@/components/three/scenes").then((scenes) => scenes.GraduationScene), { ssr: false });

const chapters = [
  {
    id: "class",
    title: "Class of 2026",
    text: "Bachelor of Computer Science, New Cairo Academy. October 2022 to July 2026, GPA 3.1.",
  },
  {
    id: "engineer",
    title: "Engineer",
    text: "That is what the gold lettering on my cap says.",
  },
  {
    id: "project",
    title: "Intelligent Employment System",
    text: "Our graduation project: a recruitment platform that scores CVs and interviews with AI. I led the backend in a team of seven.",
    link: { text: "See the project", href: "#works" },
  },
];

type Chapter = (typeof chapters)[number];

/** Scroll position where each next chapter's text takes over. */
const CUTS = [0.3, 0.58];

function ChapterText({ chapter, first }: { chapter: Chapter; first: boolean }) {
  const Title = first ? "h2" : "h3";
  return (
    <>
      <Title className="font-heading text-4xl leading-[0.95] font-bold tracking-tight text-balance text-cream md:text-6xl">
        {chapter.title}
      </Title>
      <p className="mt-4 max-w-lg text-base text-pretty text-cream/80 md:mt-6 md:text-xl md:leading-relaxed">{chapter.text}</p>
      {chapter.link && (
        <a
          href={chapter.link.href}
          className="mt-5 inline-block border-b border-accent/60 pb-1 text-base text-accent transition-colors hover:border-cream hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent md:mt-8 md:text-lg"
        >
          {chapter.link.text}
        </a>
      )}
    </>
  );
}

function ScrollStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const webgl = useWebGLSupport();
  const nearby = useInView(containerRef, { margin: "1200px", once: true });
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const glowOpacity = useTransform(scrollYProgress, [0, 0.3, 0.5, 1], [0.5, 1, 0.5, 0.8]);
  // The cap's stops scroll past like any others, but only while the chapters change.
  const gownY = useTransform(scrollYProgress, [0, 0.2, 0.38, 1], ["0svh", "0svh", "-70svh", "-70svh"]);
  const engineerY = useTransform(scrollYProgress, [0, 0.2, 0.38, 0.5, 0.68, 1], ["70svh", "70svh", "0svh", "0svh", "-70svh", "-70svh"]);
  const bookY = useTransform(scrollYProgress, [0, 0.5, 0.68, 1], ["100svh", "100svh", "0svh", "0svh"]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setActive(CUTS.filter((cut) => value > cut).length);
  });

  /** The link in a later chapter can be reached with the keyboard, so the story turns to it. */
  const showChapter = (index: number) => {
    const container = containerRef.current;
    if (index === active || !container) return;
    const start = window.scrollY + container.getBoundingClientRect().top;
    const middle = ((CUTS[index - 1] ?? 0) + (CUTS[index] ?? 1)) / 2;
    const top = start + middle * (container.offsetHeight - window.innerHeight);
    // After the browser's own jump to the focused link.
    requestAnimationFrame(() => window.scrollTo({ top, behavior: "instant" }));
  };

  return (
    <div ref={containerRef} className="relative h-[380svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_36%,var(--color-wine-600),transparent_62%)] md:bg-[radial-gradient(circle_at_70%_46%,var(--color-wine-600),transparent_50%)]"
          style={{ opacity: glowOpacity }}
        />

        {webgl && nearby && (
          <div className="pointer-events-none absolute inset-0">
            <GraduationScene progress={scrollYProgress} />
          </div>
        )}

        <div className="absolute inset-x-[5%] bottom-[5svh] grid items-end md:right-[56%] md:bottom-[14svh] md:left-[6%]">
          {chapters.map((chapter, index) => (
            <div
              key={chapter.id}
              onFocus={() => showChapter(index)}
              className={`col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out ${
                index === active
                  ? "opacity-100"
                  : `pointer-events-none opacity-0 ${index < active ? "-translate-y-8" : "translate-y-8"}`
              }`}
            >
              <ChapterText chapter={chapter} first={index === 0} />
            </div>
          ))}
        </div>

        <motion.div className="absolute top-[38svh] left-1/2 md:top-[45svh] md:left-[70%]" style={{ y: gownY }}>
          <CapStop id="gown" className="w-[min(58vw,38svh)] -translate-1/2 md:w-[min(32vw,48svh)]" />
        </motion.div>
        <motion.div className="absolute top-[38svh] left-1/2 md:top-[46svh] md:left-[68%]" style={{ y: engineerY }}>
          <CapStop id="engineer" className="w-[min(78vw,46svh)] -translate-1/2 md:w-[min(42vw,64svh)]" />
        </motion.div>
        <motion.div className="absolute top-[26svh] left-1/2 md:top-[28svh] md:left-[70%]" style={{ y: bookY }}>
          <CapStop id="book" className="w-[21svh] -translate-1/2 md:w-[34svh]" />
        </motion.div>
      </div>
    </div>
  );
}

export default function Graduation() {
  const reducedMotion = useReducedMotion();
  const webgl = useWebGLSupport();

  return (
    <section id="graduation" className="relative w-full bg-bg text-cream">
      {webgl === false || reducedMotion ? (
        <div className="grid gap-12 px-[5%] py-24 md:grid-cols-3 md:gap-8">
          {chapters.map((chapter, index) => (
            <div key={chapter.id}>
              <ChapterText chapter={chapter} first={index === 0} />
            </div>
          ))}
        </div>
      ) : (
        <ScrollStory />
      )}
    </section>
  );
}
