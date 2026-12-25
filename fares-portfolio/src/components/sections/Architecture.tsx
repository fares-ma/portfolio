"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useInView } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { Button } from "@ui-sdk/react/button";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import CapStop from "@/components/ui/CapStop";
import LayerTour from "@/components/sections/LayerTour";
import { systemFlows } from "@/lib/architecture";
import { useReducedMotion } from "@/lib/motion";
import { useWebGLSupport } from "@/lib/webgl";

const MicroservicesScene = dynamic(() => import("@/components/three/scenes").then((scenes) => scenes.MicroservicesScene), { ssr: false });

const STEP_DURATION = 1700;

export default function Architecture() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState({ flowId: systemFlows[0].id, stepIndex: 0, runId: 0 });
  const reducedMotion = useReducedMotion();
  const webgl = useWebGLSupport();
  const nearby = useInView(stageRef, { margin: "600px", once: true });
  const inView = useInView(stageRef, { amount: 0.35 });

  const { steps } = systemFlows.find((flow) => flow.id === run.flowId) ?? systemFlows[0];
  const stepIndex = reducedMotion ? steps.length : run.stepIndex;

  useEffect(() => {
    if (!inView || stepIndex >= steps.length) return;
    const timer = setTimeout(() => {
      setRun((current) => ({ ...current, stepIndex: current.stepIndex + 1 }));
    }, STEP_DURATION);
    return () => clearTimeout(timer);
  }, [inView, run, stepIndex, steps.length]);

  const start = (flowId: string) => setRun((current) => ({ flowId, stepIndex: 0, runId: current.runId + 1 }));

  return (
    <section id="architecture" className="relative w-full bg-bg text-cream">
      <LayerTour />

      <div className="relative -mt-8 rounded-t-[2rem] bg-linear-to-b from-wine-800 to-bg to-80% px-[5%] pt-24 pb-12 sm:px-[3%] md:-mt-14 md:rounded-t-[3.5rem]">
      <CapStop id="request" className="absolute top-16 right-[5%] w-20 md:right-[8%] md:w-48" />
      <h2 className="max-md:max-w-[72%] font-heading text-5xl md:text-7xl font-extrabold uppercase leading-none text-cream/90">
        Follow a request /
      </h2>
      <p className="mt-6 max-w-2xl text-xl sm:text-2xl font-medium text-cream/70 text-balance">
        This is my e-commerce platform. Pick something a shopper does and watch it cross the services.
      </p>

      <SegmentedControl
        aria-label="Request to follow"
        value={run.flowId}
        onValueChange={(next) => {
          if (next) start(next);
        }}
        className="relative isolate mt-10 inline-flex max-w-full flex-wrap gap-1 rounded-2xl border border-cream/15 bg-cream/5 p-1.5"
      >
        <SegmentedControlIndicator className="absolute -z-10 top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-xl bg-accent transition-[top,left,width,height] duration-300 ease-out not-data-visible:hidden data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
        {systemFlows.map((flow) => (
          <SegmentedControlItem
            key={flow.id}
            value={flow.id}
            className="rounded-xl px-4 py-2 font-mono text-xs sm:text-sm text-cream/75 transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-checked:font-bold data-checked:text-bg"
          >
            {flow.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>

      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-center">
        <div ref={stageRef} className="relative h-[52vh] min-h-[320px] lg:col-span-8 lg:h-[76vh] [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
          {webgl && nearby && (
            <MicroservicesScene steps={steps} stepIndex={stepIndex} runId={run.runId} reducedMotion={reducedMotion} />
          )}
          {webgl === false && (
            <Image
              src="/images/project_microservices.svg"
              alt="Diagram of the e-commerce platform: gateway, five services, RabbitMQ and their databases"
              fill
              className="object-contain"
            />
          )}
        </div>

        <div className="lg:col-span-4">
          <ol aria-label="Request steps" className="flex flex-col">
            {steps.map((step, index) => {
              const current = index === stepIndex;
              const done = index < stepIndex;
              return (
                <li
                  key={`${run.flowId}-${index}`}
                  aria-current={current ? "step" : undefined}
                  className={`grid grid-cols-[4.5rem_1fr] items-baseline gap-3 border-b border-cream/10 py-4 text-lg transition-colors duration-300 ${
                    current ? "text-cream" : done ? "text-cream/75" : "text-cream/50"
                  }`}
                >
                  <span className={`font-mono text-sm ${current || done ? "text-accent" : ""}`}>{step.via}</span>
                  <span>{step.text}</span>
                </li>
              );
            })}
          </ol>
          {!reducedMotion && (
            <Button
              onClick={() => start(run.flowId)}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/5 px-5 py-2.5 font-mono text-sm text-cream transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Replay
            </Button>
          )}
        </div>
      </div>
      </div>
    </section>
  );
}
