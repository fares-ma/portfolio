"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { GithubIcon } from "@/components/ui/Icons";

type ProjectCategory = "all" | "microservices" | "api" | "mvc" | "fullstack";

interface ProjectItem {
  id: string;
  category: Exclude<ProjectCategory, "all">;
  title: string;
  techString: string;
  description: string;
  image: string;
  tags: string[];
  links: { text: string; url: string }[];
}

const categories: { value: ProjectCategory; label: string }[] = [
  { value: "all", label: "All Projects" },
  { value: "microservices", label: "Microservices" },
  { value: "api", label: "Web APIs" },
  { value: "mvc", label: "MVC Apps" },
  { value: "fullstack", label: "Full-Stack" },
];

const projects: ProjectItem[] = [
  {
    id: "ies",
    category: "fullstack",
    title: "Intelligent Employment System (IES)",
    techString: "ASP.NET Core · Clean Architecture · Angular 17 · EF Core · SQL Server · Python (FastAPI) · JWT",
    description:
      "AI-powered recruitment platform (Graduation Project). Led backend development within a 7-member team using ASP.NET Core with Clean Architecture and integrated a Python FastAPI microservice for AI-driven resume scoring and interview evaluation.",
    image: "/images/project_ies.png",
    tags: ["ASP.NET Core", "FastAPI", "2026"],
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/Intelligent_Employment_System" },
      { text: "Live Demo", url: "https://ies.runasp.net/" },
      { text: "Demo Video", url: "https://drive.google.com/file/d/165EpkJJ71wBCNGEW0z68YcBueoEsuzwU/view" },
    ],
  },
  {
    id: "ecommerce-microservices",
    category: "microservices",
    title: "E-Commerce Microservices Platform",
    techString: ".NET Aspire · Clean Arch · DDD · CQRS (MediatR) · gRPC · RabbitMQ · MassTransit · Ocelot · Duende IdentityServer · MongoDB · PostgreSQL · Redis · SQL Server · ELK · OpenTelemetry · Docker",
    description:
      "Distributed, event-driven e-commerce backend with 5 independently deployable microservices (Catalog, Basket, Discount, Ordering, Identity), sync gRPC discount lookups, async RabbitMQ/MassTransit checkout, side-by-side API v1/v2 versioning, and centralized observability via Serilog, OpenTelemetry, and ELK.",
    image: "/images/project_microservices.svg",
    tags: [".NET Aspire", "CQRS / gRPC", "2026"],
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/E-CommerceMicroService" },
    ],
  },
  {
    id: "fares-store-api",
    category: "api",
    title: "Fares Store API — E-Commerce Backend",
    techString: ".NET 10 · ASP.NET Core Web API · EF Core · Redis · JWT · Clean Architecture · Stripe · AutoMapper",
    description:
      "Production-deployed e-commerce RESTful API with Stripe payment integration, JWT authentication, and dynamic product filtering/pagination. Integrated Redis for basket management and response caching, reducing API latency by 25%.",
    image: "/images/project_fares_store.png",
    tags: [".NET 10", "Redis · -25% Latency", "2025"],
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/Store.Fares" },
      { text: "Swagger UI", url: "http://faresstore.runasp.net/swagger/index.html" },
    ],
  },
  {
    id: "articles-api",
    category: "api",
    title: "Articles Management API",
    techString: ".NET 10 · ASP.NET Core Web API · EF Core · SQL Server · JWT · AutoMapper · AWS S3 · xUnit · Docker",
    description:
      "Scalable Clean Architecture API for articles and newspaper data with pagination, tag filtering, and AWS S3 fallback that reduced external dependency by 50%. Achieved 100% unit test pass rate and containerized with Docker.",
    image: "/images/project_articles.png",
    tags: [".NET 10", "AWS S3 · 100% Tests", "2025"],
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/Articles_API_Task_02" },
      { text: "Swagger UI", url: "http://faresarticles.runasp.net/swagger/index.html" },
    ],
  },
  {
    id: "travel-booking",
    category: "mvc",
    title: "Travel Booking System",
    techString: "ASP.NET Core 10 · MVC · ASP.NET Identity · xUnit",
    description:
      "Production-ready travel booking platform built and delivered to a freelance client within 3 weeks, engineered with role-based access control (RBAC) via ASP.NET Identity and encrypted file uploads.",
    image: "/images/project_travel.png",
    tags: ["MVC", "Freelance · 3 Weeks", "2026"],
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/TravelBookingSystem" },
      { text: "Live Demo", url: "http://farestravel.runasp.net/" },
    ],
  },
  {
    id: "company-management",
    category: "mvc",
    title: "Company Management System (MVC)",
    techString: "ASP.NET Core MVC · EF Core · SQL Server · ASP.NET Identity · LINQ · C#",
    description:
      "Multi-role system (Admin/Manager/Staff) built with ASP.NET Core MVC and ASP.NET Identity for secure department and employee management. Reduced controller complexity by 20% through strategic refactoring.",
    image: "/images/project_company.png",
    tags: ["MVC", "Identity · -20% Complexity", "2025"],
    links: [
      { text: "GitHub Code", url: "https://github.com/fares-ma/Company.Fares" },
      { text: "Live Demo", url: "http://company-fares.runasp.net/Account/SignIn?ReturnUrl=%2F" },
    ],
  },
];

function getFilteredProjects(category: ProjectCategory) {
  if (category === "all") return projects;
  return projects.filter((project) => project.category === category);
}

export default function Projects() {
  const containerRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLSpanElement>(null);
  const [category, setCategory] = useState<ProjectCategory>("all");
  const [activeIndex, setActiveIndex] = useState(1);

  const visibleProjects = getFilteredProjects(category);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".project-title-char", {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%",
        },
        y: 60,
        opacity: 0,
        stagger: 0.04,
        duration: 0.8,
        ease: "power3.out",
      });

      gsap.from("#selected-works-text", {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 75%",
        },
        opacity: 0,
        y: 30,
        duration: 1,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".work-card");

      function updateIndex(newIndex: number) {
        if (!indexRef.current) return;
        gsap.to(indexRef.current, {
          y: -20,
          opacity: 0,
          duration: 0.2,
          onComplete: () => {
            setActiveIndex(newIndex);
            if (indexRef.current) {
              gsap.fromTo(
                indexRef.current,
                { y: 20, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.2 }
              );
            }
          },
        });
      }

      cards.forEach((card, i) => {
        ScrollTrigger.create({
          trigger: card,
          start: "top 50%",
          end: "bottom 50%",
          onEnter: () => updateIndex(i + 1),
          onEnterBack: () => updateIndex(i + 1),
        });
      });

      ScrollTrigger.refresh();
    }, containerRef);

    return () => ctx.revert();
  }, [category]);

  return (
    <section
      ref={containerRef}
      id="works"
      className="relative w-full px-[5%] sm:px-[3%] py-24 mb-20 bg-[#050510] text-white"
    >
      <div className="flex flex-col">
        <h3 className="font-heading text-5xl md:text-7xl font-extrabold uppercase leading-none text-white/90">
          {"Selected Projects /".split("").map((char, i) => (
            <span key={`char-${i}`} className="project-title-char inline-block">
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </h3>

        <div
          id="selected-works-text"
          className="grid grid-cols-1 sm:grid-cols-12 mt-12 gap-4 items-start sm:justify-end text-white/70"
        >
          <p className="sm:col-span-4 text-center sm:text-left font-mono tracking-widest text-sm lg:col-start-2">
            ( {visibleProjects.length} {visibleProjects.length === 1 ? "PROJECT" : "PROJECTS"} )
          </p>
          <p className="text-xl sm:text-2xl font-medium sm:col-span-8 lg:col-span-7 text-balance sm:font-semibold">
            Production-ready APIs, distributed microservices, and full-stack platforms engineered with Clean Architecture and modern .NET.
          </p>
        </div>
      </div>

      <Tabs
        value={category}
        onValueChange={(next) => {
          if (next) {
            setCategory(next as ProjectCategory);
            setActiveIndex(1);
          }
        }}
        className="mt-10"
      >
        <TabsList
          aria-label="Project Categories"
          className="inline-flex flex-wrap gap-2 rounded-2xl border border-white/15 bg-white/5 p-1.5"
        >
          {categories.map((item) => (
            <TabsTab
              key={item.value}
              value={item.value}
              className="rounded-xl px-4 py-2 font-mono text-xs sm:text-sm uppercase tracking-wider text-white/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-selected:bg-accent data-selected:text-[#050510] data-selected:font-bold"
            >
              {item.label}
            </TabsTab>
          ))}
        </TabsList>

        {categories.map((cat) => {
          const panelProjects = getFilteredProjects(cat.value);
          return (
            <TabsPanel key={cat.value} value={cat.value} className="mt-12">
              <div className="relative flex flex-col md:grid md:grid-cols-12 lg:mt-[6%] gap-x-8">
                <div className="hidden md:flex sticky top-32 col-span-5 h-fit w-full overflow-hidden text-[20vw] leading-[0.8] font-bold text-white/10 font-heading">
                  <span className="relative -tracking-wider">0</span>
                  <span ref={indexRef} className="relative -tracking-wider will-change-transform">
                    {activeIndex}.
                  </span>
                </div>

                <aside className="relative col-span-full flex flex-col space-y-16 md:space-y-24 md:col-span-7 min-w-0">
                  {panelProjects.map((project) => (
                    <div key={project.id} className="work-card relative min-w-0 w-full group">
                      <div className="relative w-full aspect-[4/3] overflow-hidden rounded-2xl bg-[#050510] border border-white/10">
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          className={`${
                            project.image.endsWith(".svg")
                              ? "object-contain p-2"
                              : "object-cover"
                          } transition-transform duration-700 ease-in-out group-hover:scale-105`}
                        />
                      </div>

                      <div className="min-w-0 overflow-hidden mt-6">
                        <p className="text-base md:text-lg font-mono text-white/55 mb-3 break-words">
                          {project.techString}
                        </p>

                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <h3 className="text-3xl md:text-4xl font-bold font-heading uppercase text-white/90 group-hover:text-accent transition-colors break-words">
                            {project.title}
                          </h3>

                          <div className="flex flex-wrap gap-2 select-none shrink-0 sm:justify-end">
                            {project.tags.map((tag, tIndex) => (
                              <p
                                key={`${project.id}-${tag}`}
                                className={`rounded-full border px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm transition-all duration-500 ease-in-out ${
                                  tIndex === project.tags.length - 1
                                    ? "border-accent bg-accent text-[#050510] font-semibold"
                                    : "border-white/20 text-white/75 group-hover:border-white/50 group-hover:text-white"
                                }`}
                              >
                                {tag}
                              </p>
                            ))}
                          </div>
                        </div>

                        <p className="text-white/75 mt-4 max-w-xl text-lg md:text-xl leading-relaxed">
                          {project.description}
                        </p>

                        <div className="flex flex-wrap gap-4 mt-6">
                          {project.links.map((link) => (
                            <a
                              key={`${project.id}-${link.text}`}
                              href={link.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 bg-white/5 hover:bg-accent hover:border-accent hover:text-[#050510] text-white transition-all duration-300 font-mono text-sm shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                              {link.text.includes("GitHub") && <GithubIcon className="w-4 h-4" />}
                              {link.text} →
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </aside>
              </div>
            </TabsPanel>
          );
        })}
      </Tabs>
    </section>
  );
}
