"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";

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
      "Clean Architecture",
      "Onion Architecture",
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
      "Azure",
      "Nginx",
      "Azure DevOps CI/CD",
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
      "OpenCode CLI",
      "GitHub Spec-Kit",
      "MCP Servers",
      "Agent Skills",
      "CodeRabbit",
      "TestSprite",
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
      gsap.fromTo(
        ".about-photo-wrapper",
        { opacity: 0, y: 50, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".about-photo-wrapper",
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );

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
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="about"
      className="w-full py-32 bg-[#050510] relative text-white overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-16 lg:gap-24 items-start">
        <div className="md:col-span-5 flex justify-center md:sticky md:top-24">
          <div className="about-photo-wrapper relative w-full max-w-[450px] aspect-[3/4] overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl">
            <Image
              src="/images/profile.jpg"
              alt="Fares Mohamed Elsayed"
              fill
              className="object-cover transition-transform duration-700 hover:scale-105"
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

          <p className="about-subtitle text-xl sm:text-2xl font-medium text-white/90 leading-relaxed mb-12 select-none">
            Backend .NET Developer with 1+ year of hands-on experience designing and deploying scalable, production-ready RESTful APIs and distributed microservices using ASP.NET Core.
          </p>

          <div className="about-desc-container grid grid-cols-1 sm:grid-cols-12 gap-6 items-start border-t border-white/10 pt-10">
            <div className="sm:col-span-3 font-mono text-accent text-sm tracking-widest uppercase py-1 select-none">
              ( About Me )
            </div>

            <div className="sm:col-span-9 flex flex-col gap-8 text-white/75 text-lg leading-relaxed select-none">
              <p className="about-desc-p">
                Proficient in Clean Architecture, CQRS, DDD, EF Core, JWT authentication, Redis caching, RabbitMQ, gRPC, Docker, and automated testing with xUnit. Passionate about clean code, SOLID principles, and performance optimization.
              </p>
              <p className="about-desc-p">
                Computer Science graduate from New Cairo Academy (GPA 3.1, Jul 2026), 2nd place winner in the DEPI Round 3 competition (Feb 2026), and ECPC competitive programmer (Aug 2026). Experienced in Agile/Scrum teams and independent freelance full-stack delivery.
              </p>
            </div>
          </div>

          <div className="mt-12 border-t border-white/10 pt-10">
            <h4 className="font-mono text-accent text-sm mb-6 uppercase tracking-wider">
              ( Technical Skills )
            </h4>

            <Tabs defaultValue="backend" className="flex flex-col gap-5">
              <TabsList
                aria-label="Technical Skill Categories"
                className="inline-flex flex-wrap gap-2 rounded-2xl border border-white/15 bg-white/5 p-1.5 w-fit"
              >
                {skillGroups.map((group) => (
                  <TabsTab
                    key={group.value}
                    value={group.value}
                    className="rounded-xl px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-white/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-selected:bg-accent data-selected:text-[#050510] data-selected:font-bold"
                  >
                    {group.label}
                  </TabsTab>
                ))}
              </TabsList>

              {skillGroups.map((group) => (
                <TabsPanel key={group.value} value={group.value}>
                  <div className="flex flex-wrap gap-2.5">
                    {group.skills.map((skill) => (
                      <span
                        key={`${group.value}-${skill}`}
                        className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-xs sm:text-sm text-white/85 hover:border-accent/60 hover:text-accent transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </TabsPanel>
              ))}
            </Tabs>

            <div className="flex flex-wrap gap-3 mt-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://skillicons.dev/icons?i=cs,dotnet,docker,kubernetes,postgres,mongodb,redis,aws,azure,angular,tailwind,git,github,postman,vscode&theme=dark"
                alt="Core Tech Stack Icons"
                className="max-w-full drop-shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all duration-300 hover:drop-shadow-[0_0_25px_rgba(6,182,212,0.6)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
