"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionConfig } from "framer-motion";
import Loader from "@/components/ui/Loader";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CustomCursor from "@/components/ui/CustomCursor";
import PortfolioToastRegion from "@/components/ui/PortfolioToastRegion";
import { registerPortfolioAgentTools } from "@/lib/agent";
import { prefersReducedMotion, useReducedMotion } from "@/lib/motion";
import { useWebGLSupport } from "@/lib/webgl";

const CapJourney = dynamic(() => import("@/components/three/scenes").then((scenes) => scenes.CapJourney), { ssr: false });

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isWritten, setIsWritten] = useState(false);
  const [capReady, setCapReady] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const reducedMotion = useReducedMotion();
  const webgl = useWebGLSupport();
  const hasCap = webgl && !reducedMotion;

  const handleWritten = useCallback(() => setIsWritten(true), []);
  const handleCapReady = useCallback(() => setCapReady(true), []);

  const handleLoaded = useCallback(() => {
    // Lenis and ScrollTrigger need the real time, even after a slow frame.
    gsap.ticker.lagSmoothing(0);
    setIsLoaded(true);
    document.body.classList.add("loaded");
    window.dispatchEvent(new Event("site-preloader-complete"));
  }, []);

  useEffect(() => {
    return registerPortfolioAgentTools();
  }, []);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
    // During the intro a slow frame pauses the animation instead of skipping part of it.
    gsap.ticker.lagSmoothing(100, 33);

    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(onTick);
    };
  }, []);

  // Sections change height as their scenes load and filters are used, which moves every trigger below them.
  useEffect(() => {
    let height = document.body.offsetHeight;
    const refresh = gsap.delayedCall(0.2, () => ScrollTrigger.refresh()).pause();
    const observer = new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      refresh.restart(true);
    });
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      refresh.kill();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />
      {!isLoaded && <Loader onWritten={handleWritten} ready={!hasCap || capReady} onComplete={handleLoaded} />}
      <a
        href="#content"
        className="fixed top-6 left-6 z-[5001] rounded-full bg-accent px-6 py-3.5 font-semibold text-bg outline-2 outline-offset-4 outline-accent not-focus:sr-only"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="content" className="flex-1 w-full relative">{children}</main>
      <Footer />
      {hasCap && isWritten && <CapJourney onReady={handleCapReady} />}
      <PortfolioToastRegion />
    </MotionConfig>
  );
}
