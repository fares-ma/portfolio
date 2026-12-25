"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { playInView, prefersReducedMotion } from "@/lib/motion";

export default function Marquee() {
  const marqueeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = marqueeRef.current;
    if (!element || prefersReducedMotion()) return;

    const width = element.scrollWidth / 2;
    const loop = gsap.to(element, {
      x: -width,
      ease: "none",
      duration: 15,
      repeat: -1,
      modifiers: {
        x: gsap.utils.unitize((x) => parseFloat(x) % width)
      }
    });

    const stopLoop = playInView(element, loop);

    // Scrolling drives it: faster and more slanted the quicker the page moves.
    gsap.registerPlugin(ScrollTrigger);
    const skewTo = gsap.quickTo(element, "skewX", { duration: 0.5, ease: "power3.out" });
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const velocity = gsap.utils.clamp(-3000, 3000, self.getVelocity());
        skewTo(velocity / -130);
        gsap
          .timeline({ defaults: { overwrite: true } })
          .to(loop, { timeScale: 1 + Math.abs(velocity) / 350, duration: 0.2 })
          .to(loop, { timeScale: 1, duration: 1.4 });
        settle.restart(true);
      },
    });
    const settle = gsap.delayedCall(0.12, () => skewTo(0)).pause();

    return () => {
      trigger.kill();
      settle.kill();
      stopLoop();
    };
  }, []);

  return (
    <section aria-hidden="true" className="text-wine-600 relative h-[8rem] sm:h-[12rem] w-full overflow-hidden leading-none bg-cream flex items-center">
      <div ref={marqueeRef} className="flex whitespace-nowrap will-change-transform">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex items-center text-4xl sm:text-7xl font-bold uppercase tracking-widest">
            <span className="mx-12">Backend Developer</span>
            <svg className="w-8 h-8 sm:w-16 sm:h-16 fill-accent" viewBox="0 0 100 101" xmlns="http://www.w3.org/2000/svg">
              <path d="M49.8234 1.99099C49.4293 9.09696 46.8886 17.4122 43.0707 24.0426C35.0272 38.01 21.1141 47.4665 5.21739 49.7899C4.1712 49.9394 2.55435 50.1024 1.65761 50.1567C0.747283 50.1975 0 50.279 0 50.3334C0 50.3877 0.747283 50.4692 1.65761 50.51C2.55435 50.5644 4.1712 50.7274 5.21739 50.8769C21.1141 53.2002 35.0272 62.6567 43.0707 76.6241C46.8886 83.2546 49.4293 91.5698 49.8234 98.6758C49.8641 99.5861 49.9457 100.333 50 100.333C50.0543 100.333 50.1359 99.5861 50.1766 98.6758C50.5707 91.5698 53.1114 83.2546 56.9293 76.6241C64.9728 62.6567 78.8859 53.2002 94.7826 50.8769C95.8288 50.7274 97.4456 50.5644 98.3424 50.51C99.2527 50.4692 100 50.3877 100 50.3334C100 50.279 99.2527 50.1975 98.3424 50.1567C97.4456 50.1024 95.8288 49.9394 94.7826 49.7899C78.8859 47.4665 64.9728 38.01 56.9293 24.0426C53.1114 17.4122 50.5707 9.09696 50.1766 1.99099C50.1359 1.08066 50.0543 0.333377 50 0.333377C49.9457 0.333377 49.8641 1.08066 49.8234 1.99099Z"></path>
            </svg>
            <span className="mx-12">.NET Developer</span>
            <svg className="w-8 h-8 sm:w-16 sm:h-16 fill-accent" viewBox="0 0 100 101" xmlns="http://www.w3.org/2000/svg">
              <path d="M49.8234 1.99099C49.4293 9.09696 46.8886 17.4122 43.0707 24.0426C35.0272 38.01 21.1141 47.4665 5.21739 49.7899C4.1712 49.9394 2.55435 50.1024 1.65761 50.1567C0.747283 50.1975 0 50.279 0 50.3334C0 50.3877 0.747283 50.4692 1.65761 50.51C2.55435 50.5644 4.1712 50.7274 5.21739 50.8769C21.1141 53.2002 35.0272 62.6567 43.0707 76.6241C46.8886 83.2546 49.4293 91.5698 49.8234 98.6758C49.8641 99.5861 49.9457 100.333 50 100.333C50.0543 100.333 50.1359 99.5861 50.1766 98.6758C50.5707 91.5698 53.1114 83.2546 56.9293 76.6241C64.9728 62.6567 78.8859 53.2002 94.7826 50.8769C95.8288 50.7274 97.4456 50.5644 98.3424 50.51C99.2527 50.4692 100 50.3877 100 50.3334C100 50.279 99.2527 50.1975 98.3424 50.1567C97.4456 50.1024 95.8288 49.9394 94.7826 49.7899C78.8859 47.4665 64.9728 38.01 56.9293 24.0426C53.1114 17.4122 50.5707 9.09696 50.1766 1.99099C50.1359 1.08066 50.0543 0.333377 50 0.333377C49.9457 0.333377 49.8641 1.08066 49.8234 1.99099Z"></path>
            </svg>
          </div>
        ))}
      </div>
    </section>
  );
}
