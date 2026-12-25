"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CapStop from "@/components/ui/CapStop";
import SplitTitle from "@/components/ui/SplitTitle";

/** Each card is a lighter wine than the one it slides over. */
const services = [
  {
    id: "01",
    shade: "bg-wine-800",
    title: "Backend & Microservices Architecture",
    description:
      "I design and build resilient, scalable backend systems and event-driven microservices with ASP.NET Core, Clean Architecture, DDD, and CQRS tailored to production requirements.",
    features: [
      "ASP.NET Core Web API & MVC",
      "Distributed Microservices, CQRS & DDD",
      "gRPC, RabbitMQ / MassTransit & API Gateways (YARP / Ocelot)",
    ],
  },
  {
    id: "02",
    shade: "bg-wine-700",
    title: "Database & Performance Engineering",
    description:
      "I architect polyglot data layers, optimize complex queries, and apply caching and reliability patterns so your APIs stay fast and consistent under heavy traffic.",
    features: [
      "SQL Server, PostgreSQL & MongoDB",
      "Redis Caching & Elasticsearch",
      "Query Tuning, Idempotency Keys & Rate Limiting",
    ],
  },
  {
    id: "03",
    shade: "bg-wine-600",
    title: "Cloud, DevOps & Observability",
    description:
      "I containerize, orchestrate, and monitor services end-to-end with automated tests and structured telemetry for confident deployments.",
    features: [
      "Docker, Kubernetes & Helm",
      "AWS S3, GitHub Actions & Azure DevOps",
      ".NET Aspire, OpenTelemetry, Serilog & ELK Stack",
    ],
  },
];

export default function Services() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".service-header-char", {
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
          },
          y: 50,
          opacity: 0,
          stagger: 0.05,
          duration: 0.8,
          ease: "power3.out",
        });

        gsap.from(".service-desc", {
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 75%",
          },
          opacity: 0,
          y: 30,
          duration: 1,
        });

        const cards = gsap.utils.toArray<HTMLElement>(".service-card");
        cards.forEach((card, index) => {
          gsap.fromTo(
            card.querySelector(".service-line"),
            { scaleX: 0 },
            { scaleX: 1, ease: "none", scrollTrigger: { trigger: card, start: "top 100%", end: "top 45%", scrub: 0.5 } }
          );
          // Each card sinks back into the dark as the next one slides over it.
          const next = cards[index + 1];
          if (!next) return;
          gsap.to(card.querySelector(".service-body"), {
            scale: 0.92,
            opacity: 0.25,
            transformOrigin: "50% 0%",
            ease: "none",
            scrollTrigger: { trigger: next, start: "top 75%", end: "top 20%", scrub: true },
          });
        });
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="services"
      className="relative w-full px-[5%] sm:px-[3%] pt-24 bg-wine-900 text-cream"
    >
      <div className="flex flex-col w-full mb-20">
        <h2 className="font-heading text-5xl md:text-7xl font-extrabold uppercase leading-tight overflow-hidden">
          <SplitTitle text="What I do /" charClassName="service-header-char" />
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-12 mt-12 gap-8 items-start service-desc">
          <p className="text-cream/55 text-center md:text-left md:col-span-4 font-mono tracking-widest">
            ( SERVICES )
          </p>
          <p className="text-xl md:text-2xl font-medium text-cream/80 md:col-span-8 md:col-start-5 leading-relaxed">
            Robust backend infrastructure doesn&apos;t happen by chance, it is built with intention. I engineer secure, distributed, and observable solutions that make your application&apos;s foundation unbreakable.
          </p>
        </div>
      </div>

      <div className="relative w-full mt-20">
        <div className="absolute inset-y-0 left-0 z-20 w-1/3 max-md:hidden" aria-hidden="true">
          <CapStop id="services" className="sticky top-[42vh] mx-auto w-[min(17vw,38vh)]" />
        </div>
        <div className="flex flex-col gap-0">
          {services.map((service, index) => (
            <div
              key={service.id}
              className={`service-card relative md:sticky ${service.shade} -mx-[5.556%] px-[5.556%] sm:-mx-[3.191%] sm:px-[3.191%]`}
              style={{
                top: `${10 + index * 5}vh`,
                zIndex: index + 10,
              }}
            >
              <div className="service-line absolute inset-x-0 top-0 h-px origin-left bg-linear-to-r from-accent via-accent/60 to-accent/10" />
              <CapStop id="serviceCard" className="absolute top-4 right-1 w-20 md:hidden" />
              <div className="service-body">
              <div className="flex flex-col md:grid md:grid-cols-12 items-start md:items-center gap-4 md:gap-6 py-8">
                <span className="md:col-span-2 text-cream/55 font-mono text-xl">
                  ( {service.id} )
                </span>
                <h3 className="md:col-span-6 md:col-start-5 text-3xl md:text-5xl font-bold font-heading">
                  {service.title}
                </h3>

                <div className="hidden lg:block lg:col-start-11 animate-[spin_10s_linear_infinite] motion-reduce:animate-none text-cream/20">
                  <svg
                    viewBox="0 0 200 200"
                    className="w-12 h-12 fill-current"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M100 0L170.711 29.2893L200 100L170.711 170.711L100 200L29.2893 170.711L0 100L29.2893 29.2893L100 0Z" />
                  </svg>
                </div>
              </div>

              <div className="flex flex-col md:grid md:grid-cols-12 pb-16 md:pb-24">
                <div className="md:col-span-7 md:col-start-5 flex flex-col gap-6">
                  <p className="text-lg md:text-xl text-cream/75 max-w-[50ch] leading-relaxed">
                    {service.description}
                  </p>
                  <div className="flex flex-col">
                    {service.features.map((feature, fIndex) => (
                      <div
                        key={`${service.id}-${feature}`}
                        className={`flex gap-4 py-3 items-center ${
                          fIndex < service.features.length - 1
                            ? "border-b border-cream/10"
                            : ""
                        }`}
                      >
                        <span className="font-mono text-cream/60 text-base">
                          0{fIndex + 1}
                        </span>
                        <span className="font-bold text-xl">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
