"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { GithubIcon } from "@/components/ui/Icons";
import CapStop from "@/components/ui/CapStop";
import TiltCard from "@/components/ui/TiltCard";
import SplitTitle from "@/components/ui/SplitTitle";
import ProjectDetails from "@/components/sections/ProjectDetails";
import { prefersReducedMotion } from "@/lib/motion";
import { projects, type ProjectItem } from "@/lib/projects";

type ProjectCategory = "all" | ProjectItem["category"];

const categories: { value: ProjectCategory; label: string }[] = [
  { value: "all", label: "All Projects" },
  { value: "microservices", label: "Microservices" },
  { value: "api", label: "Web APIs" },
  { value: "mvc", label: "MVC Apps" },
  { value: "fullstack", label: "Full-Stack" },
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
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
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
        if (prefersReducedMotion()) {
          setActiveIndex(newIndex);
          return;
        }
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

      // Cards stand up out of the floor as they come in.
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".work-card-visual").forEach((visual) => {
          gsap.fromTo(
            visual,
            { rotationX: 48, y: 90, scale: 0.86, opacity: 0.2, transformPerspective: 1200, transformOrigin: "50% 100%" },
            {
              rotationX: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              ease: "power1.out",
              scrollTrigger: { trigger: visual.parentElement, start: "top 100%", end: "top 45%", scrub: 0.5 },
            }
          );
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
      className="relative w-full px-[5%] sm:px-[3%] py-24 mb-20 bg-linear-to-b from-bg via-wine-900 to-bg text-cream"
    >
      <CapStop id="works" className="absolute -top-4 right-[6%] w-40 max-md:hidden" />
      <div className="flex flex-col">
        <h2 className="font-heading text-5xl md:text-7xl font-extrabold uppercase leading-none text-cream/90">
          <SplitTitle text="Selected Projects /" charClassName="project-title-char" />
        </h2>

        <div
          id="selected-works-text"
          className="grid grid-cols-1 sm:grid-cols-12 mt-12 gap-4 items-start sm:justify-end text-cream/70"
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
          className="inline-flex flex-wrap gap-2 rounded-2xl border border-cream/15 bg-cream/5 p-1.5"
        >
          {categories.map((item) => (
            <TabsTab
              key={item.value}
              value={item.value}
              className="rounded-xl px-4 py-2 font-mono text-xs sm:text-sm uppercase tracking-wider text-cream/75 transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-selected:bg-accent data-selected:text-bg data-selected:font-bold"
            >
              {item.label}
            </TabsTab>
          ))}
        </TabsList>

        {categories.map((cat) => {
          const panelProjects = getFilteredProjects(cat.value);
          return (
            <TabsPanel key={cat.value} value={cat.value} className="mt-12 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
              <div className="relative flex flex-col md:grid md:grid-cols-12 lg:mt-[6%] gap-x-8">
                <div className="hidden md:block sticky top-28 col-span-5 h-fit w-full">
                <div aria-hidden="true" className="flex overflow-hidden text-[min(20vw,36vh)] leading-[0.8] font-bold text-wine-600 font-heading">
                  <span className="relative -tracking-wider">0</span>
                  <span ref={indexRef} className="relative -tracking-wider will-change-transform">
                    {activeIndex}.
                  </span>
                </div>
                <CapStop id="projects" className="mt-[3vh] ml-[7vw] w-[min(21vw,34vh)]" />
                </div>

                <aside className="relative col-span-full flex flex-col space-y-16 md:space-y-24 md:col-span-7 min-w-0">
                  {panelProjects.map((project) => (
                    <div key={project.id} className="work-card relative min-w-0 w-full group">
                      <div className="work-card-visual">
                      <TiltCard className="relative w-full aspect-[4/3] overflow-hidden rounded-2xl bg-bg border border-wine-600">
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
                      </TiltCard>
                      </div>
                      <CapStop id="projectCard" className="absolute -top-9 right-1 w-24 md:hidden" />

                      <div className="min-w-0 overflow-hidden mt-6">
                        <p className="text-base md:text-lg font-mono text-cream/55 mb-3 break-words">
                          {project.techString}
                        </p>

                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <h3 className="text-3xl md:text-4xl font-bold font-heading uppercase text-cream/90 group-hover:text-accent transition-colors break-words">
                            {project.title}
                          </h3>

                          <div className="flex flex-wrap gap-2 select-none shrink-0 sm:justify-end">
                            {project.tags.map((tag, tIndex) => (
                              <p
                                key={`${project.id}-${tag}`}
                                className={`rounded-full border px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm transition-all duration-500 ease-in-out ${
                                  tIndex === project.tags.length - 1
                                    ? "border-accent bg-accent text-bg font-semibold"
                                    : "border-cream/20 text-cream/75 group-hover:border-cream/50 group-hover:text-cream"
                                }`}
                              >
                                {tag}
                              </p>
                            ))}
                          </div>
                        </div>

                        <p className="text-cream/75 mt-4 max-w-xl text-lg md:text-xl leading-relaxed">
                          {project.description}
                        </p>

                        <div className="flex flex-wrap gap-4 mt-6">
                          {project.details && <ProjectDetails project={project} details={project.details} />}
                          {project.links.map((link) => (
                            <a
                              key={`${project.id}-${link.text}`}
                              href={link.url}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${link.text}: ${project.title}`}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-cream/15 bg-cream/5 hover:bg-accent hover:border-accent hover:text-bg text-cream transition-all duration-300 font-mono text-sm shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
