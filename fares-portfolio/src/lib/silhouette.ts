/**
 * How the person's head and shoulders move through the graduation video as the camera pushes in,
 * fitted to its frames: [seconds, scale, x, y]. A point p of the first frame is at p * scale + offset,
 * with offsets as fractions of the frame. It holds for the upper part of the frame, up to the last entry.
 */
const TRACK = [
  [0, 1, 0, 0],
  [0.333, 1.0137, -0.00749, -0.00098],
  [0.666, 1.0278, -0.01492, -0.00281],
  [0.999, 1.04, -0.02139, -0.00427],
  [1.332, 1.0534, -0.02882, -0.00613],
  [1.665, 1.0678, -0.03686, -0.00878],
  [1.999, 1.08, -0.04319, -0.01147],
  [2.332, 1.0944, -0.05096, -0.01535],
  [2.665, 1.1081, -0.05818, -0.01951],
  [2.998, 1.1253, -0.06778, -0.02502],
  [3.331, 1.1381, -0.0748, -0.02962],
  [3.664, 1.1534, -0.08373, -0.03574],
  [3.997, 1.1687, -0.0928, -0.04212],
  [4.33, 1.1831, -0.10139, -0.0477],
  [4.663, 1.1956, -0.10916, -0.05269],
  [4.996, 1.2116, -0.11905, -0.0578],
] as const;

const lerp = (from: number, to: number, mix: number) => from + (to - from) * mix;

/** CSS transforms, origin top left, that keep a mask cut from the first frame on the person. */
export function silhouetteAt(seconds: number) {
  const next = TRACK.findIndex(([time]) => time >= seconds);
  const to = TRACK[next === -1 ? TRACK.length - 1 : next];
  const from = TRACK[next === -1 ? TRACK.length - 1 : Math.max(0, next - 1)];
  const mix = to === from ? 0 : (seconds - from[0]) / (to[0] - from[0]);
  const scale = lerp(from[1], to[1], mix);
  const x = lerp(from[2], to[2], mix) * 100;
  const y = lerp(from[3], to[3], mix) * 100;
  return {
    mask: `translate(${x}%, ${y}%) scale(${scale})`,
    /** Undoes `mask`, for content inside it that should stay where it is. */
    content: `scale(${1 / scale}) translate(${-x}%, ${-y}%)`,
  };
}
