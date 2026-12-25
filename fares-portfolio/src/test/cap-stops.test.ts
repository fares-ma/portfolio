import { describe, expect, it } from "vitest";
import { placeCap, type CapStopId, type StopRect } from "@/lib/capStops";

const HEIGHT = 1000;
const stop = (id: CapStopId, y: number): StopRect => ({ id, x: 0, y, width: 100 });

describe("placeCap", () => {
  it("has nowhere to go without stops", () => {
    expect(placeCap([], HEIGHT)).toBeUndefined();
  });

  it("rests at a stop while the next one is far below", () => {
    const place = placeCap([stop("services", 500), stop("experience", 3000)], HEIGHT);
    expect(place?.from.id).toBe("services");
    expect(place?.mix).toBe(0);
  });

  it("flies on as a stop scrolls out, without ever turning back", () => {
    const mixes = [300, 100, -100, -300, -499].map(
      (y) => placeCap([stop("services", y), stop("experience", y + 1200)], HEIGHT)!.mix
    );
    expect(mixes[0]).toBe(0);
    expect(mixes).toEqual([...mixes].sort((a, b) => a - b));
    expect(mixes[4]).toBeGreaterThan(0.95);
  });

  it("arrives once the next stop is high enough on screen", () => {
    const place = placeCap([stop("services", -500), stop("experience", 700)], HEIGHT);
    expect(place).toMatchObject({ from: { id: "experience" }, mix: 0 });
  });

  it("leaves a stop that is still pinned when the next one gets close", () => {
    const place = placeCap([stop("services", 500), stop("experience", 800)], HEIGHT);
    expect(place?.from.id).toBe("services");
    expect(place?.mix).toBeGreaterThan(0.5);
  });

  it("follows the arrival a stop sets itself, wherever it is on screen", () => {
    const at = (arrival: number) => placeCap([stop("aloft", -200), { ...stop("hero", 500), arrival }], HEIGHT);
    expect(at(0)).toMatchObject({ from: { id: "aloft" }, mix: 0 });
    expect(at(0.4)).toMatchObject({ from: { id: "aloft" }, to: { id: "hero" }, mix: 0.4 });
    expect(at(1)).toMatchObject({ from: { id: "hero" }, mix: 0 });
  });

  it("scrolls away with its stop when the next one asks for a short flight", () => {
    const place = placeCap([stop("projectCard", -300), stop("projectCard", 900)], HEIGHT);
    expect(place?.mix).toBe(0);
  });
});
