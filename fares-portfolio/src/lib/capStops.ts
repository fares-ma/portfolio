export interface CapPose {
  /** Euler angles in radians. Around x = 1.2 the gold lettering on the board faces the visitor. */
  rotation: readonly [number, number, number];
  /** The cap has arrived once the stop is above this fraction of the screen height... */
  enter?: number;
  /** ...and flies on once the stop has scrolled above this one. */
  leave?: number;
  /** Makes the cap wait at the stop before this one, and cross over in only this much scrolling, in screen heights. */
  flight?: number;
  /** The cap comes here from the stop before without turning round. */
  glide?: boolean;
}

/** How the cap sits at each stop. Stops are visited in page order. */
export const capStops = {
  aloft: { rotation: [0.42, -0.5, 0.05] },
  hero: { rotation: [0.72, -0.35, -0.16], leave: 0.1 },
  about: { rotation: [0.34, -0.55, -0.24], enter: 0.6, leave: 0.02 },
  services: { rotation: [0.62, 0.5, 0.16] },
  serviceCard: { rotation: [0.62, 0.5, 0.16], enter: 0.42, flight: 0.28 },
  experience: { rotation: [0.8, -0.4, 0.14] },
  timeline: { rotation: [0.5, 0.3, 0.06], leave: 0.42 },
  tour: { rotation: [0.5, -0.5, -0.14], leave: 0.04 },
  request: { rotation: [0.75, 0.4, 0.14], leave: 0.12 },
  works: { rotation: [0.7, 0.4, 0.16], enter: 0.62, flight: 0.3 },
  projects: { rotation: [0.95, -0.25, -0.1], enter: 0.64, leave: 0.2, flight: 0.24 },
  projectCard: { rotation: [0.4, -0.5, -0.2], enter: 0.48, flight: 0.28 },
  gown: { rotation: [0.42, -0.75, -0.18], leave: 0.2 },
  engineer: { rotation: [1.2, 0, 0.12], leave: 0.2 },
  book: { rotation: [0.32, -0.75, -0.1], leave: 0.1 },
  achievements: { rotation: [0.7, 0.45, 0.2], leave: 0.14 },
  contact: { rotation: [0.55, -0.5, -0.12], leave: 0.12, flight: 0.3 },
  footerAbove: { rotation: [0.42, -0.5, 0.05], enter: 0.62, flight: 0.3 },
  footer: { rotation: [0.24, -0.5, -0.12], enter: 0.95, leave: 0, flight: 0.3, glide: true },
} satisfies Record<string, CapPose>;

export type CapStopId = keyof typeof capStops;

/** One stop as measured on screen, in pixels. */
export interface StopRect {
  id: CapStopId;
  x: number;
  y: number;
  width: number;
  /** How far the cap has come from the stop before, for stops that set this themselves instead of by scrolling past. */
  arrival?: number;
}

export interface CapPlace {
  from: StopRect;
  to: StopRect;
  /** 0 resting at `from`, 1 resting at `to`. */
  mix: number;
}

const ENTER = 0.7;
const LEAVE = 0.3;
/** With the previous stop still pinned on screen, the flight takes this much scrolling, in screen heights. */
const PINNED_FLIGHT = 0.45;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Finds the stop the cap is at, or the two it is flying between, from where every stop is on screen now. */
export function placeCap(stops: StopRect[], height: number): CapPlace | undefined {
  if (!stops.length) return undefined;
  const pose = (stop: StopRect): CapPose => capStops[stop.id];
  const untilArrival = (stop: StopRect) =>
    stop.arrival === undefined ? stop.y - (pose(stop).enter ?? ENTER) * height : 1 - stop.arrival;

  let index = 0;
  for (let i = stops.length - 1; i > 0; i--) {
    if (untilArrival(stops[i]) <= 0) {
      index = i;
      break;
    }
  }

  const from = stops[index];
  const to = stops[index + 1];
  if (!to) return { from, to: from, mix: 0 };

  if (to.arrival !== undefined) return { from, to, mix: clamp(to.arrival) };

  const ahead = untilArrival(to);
  const { flight } = pose(to);
  if (flight) return { from, to, mix: clamp(1 - ahead / (flight * height)) };

  const passed = Math.max(0, (pose(from).leave ?? LEAVE) * height - from.y);
  return { from, to, mix: clamp(Math.max(passed / (passed + ahead), 1 - ahead / (PINNED_FLIGHT * height))) };
}
