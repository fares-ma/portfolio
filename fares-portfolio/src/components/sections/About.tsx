"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CapStop from "@/components/ui/CapStop";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { techIcons } from "@/lib/techIcons";

const skillGroups = [
  {
    value: "backend",
    label: "Backend & Arch",
    skills: [
      "C#",
      "ASP.NET Core Web API",
      "ASP.NET Core MVC",
      "EF Core",
      "Dapper",
      "LINQ",
      "SignalR",
      "GraphQL",
      "Hangfire",
      "FluentValidation",
      "Clean Architecture",
      "Microservices",
      "CQRS (MediatR)",
      "DDD",
      "SOLID",
      "Idempotency Key",
      "Rate Limiting",
    ],
  },
  {
    value: "messaging",
    label: "Messaging & Auth",
    skills: [
      ".NET Aspire",
      "RabbitMQ",
      "MassTransit",
      "gRPC",
      "YARP",
      "Ocelot API Gateway",
      "ASP.NET Identity",
      "Duende IdentityServer",
      "JWT",
      "RBAC",
      "OAuth2",
    ],
  },
  {
    value: "cloud",
    label: "Data & DevOps",
    skills: [
      "SQL Server",
      "PostgreSQL",
      "MongoDB",
      "Redis Caching",
      "Elasticsearch",
      "Docker",
      "Docker Compose",
      "Kubernetes",
      "Helm",
      "AWS S3",
      "Nginx",
      "GitHub Actions",
      "Azure DevOps",
      "OpenTelemetry",
      "ELK Stack",
    ],
  },
  {
    value: "ai",
    label: "AI & Testing",
    skills: [
      "Antigravity IDE",
      "Claude Code",
      "GitHub Spec-Kit",
      "MCP Servers",
      "CodeRabbit",
      "xUnit",
      "Moq",
      "FluentAssertions",
      "Angular",
      "Tailwind CSS",
    ],
  },
] as const;

export default function About() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // The figure steps out of the dark as the section slides over the hero, and the halo opens behind it.
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ scrollTrigger: { trigger: containerRef.current, start: "top 85%", end: "top 5%", scrub: 0.6 } })
          .fromTo(".about-photo", { yPercent: 14, scale: 1.12, opacity: 0 }, { yPercent: 0, scale: 1, opacity: 1 }, 0)
          .fromTo(".about-halo", { scale: 0.55, opacity: 0 }, { scale: 1, opacity: 1 }, 0)
          .fromTo(".about-ring", { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 0);

        gsap.fromTo(
          ".about-title-reveal",
          { y: "100%" },
          {
            y: "0%",
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".about-title-container",
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );

        gsap.fromTo(
          ".about-subtitle",
          { opacity: 0.2, y: 15 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            scrollTrigger: {
              trigger: ".about-subtitle",
              start: "top 80%",
              end: "bottom 60%",
              scrub: 1,
            },
          }
        );

        gsap.fromTo(
          ".about-desc-p",
          { opacity: 0.1, y: 15 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.2,
            duration: 1.2,
            scrollTrigger: {
              trigger: ".about-desc-container",
              start: "top 85%",
              end: "bottom 65%",
              scrub: 1,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="about"
      className="relative z-10 w-full overflow-clip rounded-t-[2rem] border-t border-accent/50 bg-[radial-gradient(ellipse_75%_60%_at_18%_22%,var(--color-wine-800),transparent),linear-gradient(var(--color-wine-950),var(--color-bg))] bg-bg py-32 text-cream md:rounded-t-[3.5rem]"
    >
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-16 lg:gap-24 items-start">
        <div className="md:col-span-5 flex justify-center md:sticky md:top-28">
          <div className="relative aspect-[435/600] w-full max-w-[460px]">
            <div className="about-halo absolute inset-x-[4%] top-[2%] aspect-square rounded-full bg-[radial-gradient(circle,var(--color-wine-500),var(--color-wine-700)_55%,transparent_71%)]" />
            <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className="absolute inset-x-[4%] top-[2%] -rotate-[215deg]">
              <circle cx="50" cy="50" r="46" pathLength={1} strokeDasharray="0.78 2" stroke="var(--color-accent)" strokeWidth="0.5" strokeLinecap="round" className="about-ring" />
            </svg>
            <CapStop id="about" className="absolute top-[7%] left-[8%] w-[30%] -translate-1/2 md:w-[36%]" />
            <Image
              src="/images/profile-cutout.webp"
              alt="Fares Mohamed Elsayed"
              fill
              sizes="(min-width: 768px) 460px, 90vw"
              className="about-photo object-contain object-bottom"
              priority
            />
          </div>
        </div>

        <div className="md:col-span-7 flex flex-col">
          <div className="about-title-container overflow-hidden mb-8">
            <h2 className="about-title-reveal text-4xl sm:text-6xl font-extrabold uppercase leading-[0.95] font-heading">
              .NET Developer, <br />
              <span className="text-accent">Backend Engineer/</span>
            </h2>
          </div>

          <p className="about-subtitle text-xl sm:text-2xl font-medium text-cream/90 leading-relaxed mb-12">
            Backend .NET Developer with 1+ year of hands-on experience designing and deploying scalable, production-ready RESTful APIs and distributed microservices using ASP.NET Core.
          </p>

          <div className="about-desc-container grid grid-cols-1 sm:grid-cols-12 gap-6 items-start border-t border-cream/10 pt-10">
            <div className="sm:col-span-3 font-mono text-accent text-sm tracking-widest uppercase py-1">
              ( About Me )
            </div>

            <div className="sm:col-span-9 flex flex-col gap-8 text-cream/75 text-lg leading-relaxed">
              <p className="about-desc-p">
                Proficient in Clean Architecture, CQRS, DDD, EF Core, JWT authentication, Redis caching, RabbitMQ, gRPC, Docker, and automated testing with xUnit. Passionate about clean code, SOLID principles, and performance optimization.
              </p>
              <p className="about-desc-p">
                Computer Science graduate from New Cairo Academy (GPA 3.1, Jul 2026), 2nd place winner in the DEPI Software Development Track (Round 3), and ECPC competitive programmer (Aug 2026). Experienced in Agile/Scrum teams and independent freelance full-stack delivery.
              </p>
            </div>
          </div>

          <div className="mt-12 border-t border-cream/10 pt-10">
            <h3 className="font-mono text-accent text-sm mb-6 uppercase tracking-wider">
              ( Technical Skills )
            </h3>

            <Tabs defaultValue="backend" className="flex flex-col gap-5">
              <TabsList
                aria-label="Technical Skill Categories"
                className="inline-flex flex-wrap gap-2 rounded-2xl border border-cream/15 bg-cream/5 p-1.5 w-fit"
              >
                {skillGroups.map((group) => (
                  <TabsTab
                    key={group.value}
                    value={group.value}
                    className="rounded-xl px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-cream/75 transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-selected:bg-accent data-selected:text-bg data-selected:font-bold"
                  >
                    {group.label}
                  </TabsTab>
                ))}
              </TabsList>

              {skillGroups.map((group) => (
                <TabsPanel key={group.value} value={group.value} className="rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
                  <div className="flex flex-wrap gap-2.5">
                    {group.skills.map((skill) => (
                      <span
                        key={`${group.value}-${skill}`}
                        className="rounded-full border border-cream/15 bg-cream/5 px-3.5 py-1.5 font-mono text-xs sm:text-sm text-cream/85 hover:border-accent/60 hover:text-accent transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </TabsPanel>
              ))}
            </Tabs>

            <ul aria-label="Core tech stack" className="mt-8 flex max-w-[34rem] flex-wrap gap-2.5">
              {techIcons.map(({ name, path }) => (
                <li
                  key={name}
                  title={name}
                  className="grid h-12 w-12 place-items-center rounded-xl border border-accent/25 bg-linear-to-b from-accent/15 to-transparent text-accent transition-[color,border-color,box-shadow] duration-300 hover:border-accent hover:text-[#ffe2a3] hover:shadow-[0_0_24px_-4px_#f0bd5799]"
                >
                  <svg viewBox="0 0 24 24" role="img" aria-label={name} className="h-6 w-6 fill-current">
                    <path d={path} />
                  </svg>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
