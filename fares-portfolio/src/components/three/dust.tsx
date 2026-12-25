"use client";

import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Vector3 } from "three";
import { getGlowTexture } from "./glow";

const SPECKS = 170;
const LIFE_SECONDS = 1.7;
/** A jump down the page would otherwise let go of everything at once. */
const MOST_PER_FRAME = 12;
const COLORS = ["#f0bd57", "#ffe2a3", "#c98a22"].map((color) => new Color(color));

/** Gold dust shed by something on the move. The oldest specks are used again first. */
export function createDust() {
  const geometry = new BufferGeometry();
  const positions = new BufferAttribute(new Float32Array(SPECKS * 3), 3);
  const colors = new BufferAttribute(new Float32Array(SPECKS * 4), 4);
  geometry.setAttribute("position", positions);
  geometry.setAttribute("color", colors);
  const velocities = Array.from({ length: SPECKS }, () => new Vector3());
  const ages = new Float32Array(SPECKS).fill(LIFE_SECONDS);
  let next = 0;
  let owed = 0;

  return {
    geometry,

    /** Lets go of `amount` specks around `at`, spread over `size`. */
    shed(at: Vector3, size: number, amount: number) {
      const spread = () => (Math.random() - 0.5) * size;
      owed = Math.min(owed + amount, MOST_PER_FRAME);
      for (; owed >= 1; owed--) {
        const { r, g, b } = COLORS[next % COLORS.length];
        positions.setXYZ(next, at.x + spread() * 0.8, at.y + spread() * 0.45, at.z + spread() * 0.5);
        velocities[next].set(spread() * 0.3, spread() * 0.2 - size * 0.1, 0);
        colors.setXYZW(next, r, g, b, 0);
        ages[next] = Math.random() * 0.25;
        next = (next + 1) % SPECKS;
      }
    },

    update(delta: number) {
      for (let i = 0; i < SPECKS; i++) {
        if (ages[i] >= LIFE_SECONDS) continue;
        ages[i] += delta;
        const velocity = velocities[i].multiplyScalar(Math.exp(-0.9 * delta));
        velocity.y -= 0.12 * delta;
        positions.setXY(i, positions.getX(i) + velocity.x * delta, positions.getY(i) + velocity.y * delta);
        const life = Math.min(1, ages[i] / LIFE_SECONDS);
        colors.setW(i, Math.min(1, life * 9) * (1 - life) ** 1.6);
      }
      positions.needsUpdate = true;
      colors.needsUpdate = true;
    },
  };
}

export function DustPoints({ dust }: { dust: ReturnType<typeof createDust> }) {
  return (
    <points geometry={dust.geometry} frustumCulled={false}>
      <pointsMaterial
        map={getGlowTexture()}
        size={0.13}
        vertexColors
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}
