import { CanvasTexture } from "three";

let texture: CanvasTexture | undefined;

/** Soft radial falloff for additive sprites; cheaper than a bloom pass. */
export function getGlowTexture() {
  if (!texture) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const context = canvas.getContext("2d")!;
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,255,255,0.9)");
    gradient.addColorStop(0.25, "rgba(255,255,255,0.32)");
    gradient.addColorStop(0.6, "rgba(255,255,255,0.06)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    texture = new CanvasTexture(canvas);
  }
  return texture;
}
