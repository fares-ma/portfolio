import { useSyncExternalStore } from "react";

let supported: boolean | undefined;

function detectWebGL() {
  if (supported === undefined) {
    try {
      const context = document.createElement("canvas").getContext("webgl2");
      supported = Boolean(context);
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      supported = false;
    }
  }
  return supported;
}

const subscribe = () => () => {};

/** `undefined` until the page has hydrated, so nothing flashes a fallback. */
export function useWebGLSupport() {
  return useSyncExternalStore<boolean | undefined>(subscribe, detectWebGL, () => undefined);
}
