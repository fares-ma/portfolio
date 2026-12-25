import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion() {
  return window.matchMedia(QUERY).matches;
}

/** Runs an endless animation only while its element is on screen. Returns the clean-up. */
export function playInView(element: Element, loop: gsap.core.Animation) {
  loop.pause();
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) loop.play();
    else loop.pause();
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    loop.kill();
  };
}

function subscribe(onChange: () => void) {
  const mediaQuery = window.matchMedia(QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}
