"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import FaresSignature from "@/components/ui/FaresSignature";
import { prefersReducedMotion } from "@/lib/motion";

/** Sent on the window as the loader starts to open, for the hero to make its entrance. */
export const LOADER_OPENING = "site-preloader-opening";

/** Milliseconds the finished signature is held once the page is ready, and at most when it is not. */
const HOLD = 150;
const MAX_HOLD = 1000;

interface LoaderProps {
  /** The signature is finished and holds still: the moment for work that would make it stutter. */
  onWritten: () => void;
  /** That work is done. */
  ready: boolean;
  onComplete: () => void;
}

/** The signature writes itself in gold, then the dark opens from the middle onto the video. */
export default function Loader({ onWritten, ready, onComplete }: LoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [written, setWritten] = useState(false);
  const [open, setOpen] = useState(false);

  const handleWritten = useCallback(() => {
    setWritten(true);
    onWritten();
  }, [onWritten]);

  useEffect(() => {
    if (!written) return;
    const hold = setTimeout(() => setOpen(true), ready ? HOLD : MAX_HOLD);
    return () => clearTimeout(hold);
  }, [written, ready]);

  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new Event(LOADER_OPENING));
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete });
      if (prefersReducedMotion()) {
        timeline.to(containerRef.current, { opacity: 0, duration: 0.3 });
        return;
      }
      timeline
        .to(".loader-signature", { scale: 1.08, opacity: 0, duration: 0.7, ease: "sine.inOut" }, 0)
        .to(".loader-seam", { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, 0)
        .to(".loader-seam", { opacity: 0, duration: 0.6, ease: "sine.inOut" }, 0.65)
        .to(".loader-top", { yPercent: -101, duration: 1.3, ease: "power3.inOut" }, 0.15)
        .to(".loader-bottom", { yPercent: 101, duration: 1.3, ease: "power3.inOut" }, 0.15);
    }, containerRef);

    return () => ctx.revert();
  }, [open, onComplete]);

  return (
    <div ref={containerRef} className="fixed inset-0 z-[10000] flex items-center justify-center overflow-hidden">
      <div className="loader-top absolute inset-x-0 top-0 h-[calc(50%+1px)] bg-linear-to-b from-bg to-wine-700 will-change-transform" />
      <div className="loader-bottom absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-bg to-wine-700 will-change-transform" />
      <div className="loader-seam absolute inset-x-0 top-1/2 h-px origin-center scale-x-0 bg-accent shadow-[0_0_24px_4px_#f0bd5799]" />
      <div className="loader-signature relative will-change-[transform,opacity]">
        <div className="absolute inset-[-40%] animate-pulse bg-[radial-gradient(closest-side,#f0bd5722,transparent)] motion-reduce:animate-none" />
        <FaresSignature onComplete={handleWritten} className="relative w-[78vw] max-w-[620px]" />
      </div>
    </div>
  );
}
