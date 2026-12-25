import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Architecture from "@/components/sections/Architecture";
import Graduation from "@/components/sections/Graduation";
import { systemFlows } from "@/lib/architecture";

const motion = vi.hoisted(() => ({ reduced: false }));

vi.mock("@/lib/motion", () => ({ useReducedMotion: () => motion.reduced }));
vi.mock("@/lib/webgl", () => ({ useWebGLSupport: () => false }));
vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useInView: () => true,
}));
vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

const listedSteps = () => within(screen.getByRole("list", { name: "Request steps" })).getAllByRole("listitem");
const currentStep = () => listedSteps().find((item) => item.getAttribute("aria-current") === "step");

beforeEach(() => {
  motion.reduced = false;
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Architecture", () => {
  test("a request walks through its steps, and Replay starts it again", () => {
    vi.useFakeTimers();
    render(<Architecture />);
    const { steps } = systemFlows[0];

    expect(currentStep()?.textContent).toContain(steps[0].text);
    for (const step of steps.slice(1)) {
      act(() => vi.advanceTimersByTime(1700));
      expect(currentStep()?.textContent).toContain(step.text);
    }
    act(() => vi.advanceTimersByTime(1700));
    expect(currentStep()).toBeUndefined();

    act(() => screen.getByRole("button", { name: "Replay" }).click());
    expect(currentStep()?.textContent).toContain(steps[0].text);
  });

  test("picking another request shows that request's steps", async () => {
    const user = userEvent.setup();
    render(<Architecture />);
    const flow = systemFlows[1];

    await user.click(within(screen.getByRole("radiogroup", { name: "Request to follow" })).getByText(flow.label));
    expect(listedSteps()).toHaveLength(flow.steps.length);
    expect(currentStep()?.textContent).toContain(flow.steps[0].text);
  });

  test("with reduced motion every step is shown as done", () => {
    motion.reduced = true;
    render(<Architecture />);
    expect(currentStep()).toBeUndefined();
    expect(screen.queryByRole("button", { name: "Replay" })).toBeNull();
  });
});

describe("Graduation", () => {
  test("with reduced motion all three texts are laid out at once", () => {
    motion.reduced = true;
    render(<Graduation />);
    for (const name of ["Class of 2026", "Engineer", "Intelligent Employment System"]) {
      expect(screen.getByRole("heading", { name })).toBeTruthy();
    }
    expect(screen.getByRole("link", { name: "See the project" }).getAttribute("href")).toBe("#works");
  });
});
