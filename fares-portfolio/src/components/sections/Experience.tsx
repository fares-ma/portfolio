"use client";

import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  date: string;
  description: string[];
  links?: { text: string; url: string }[];
}

const EXPERIENCES: ExperienceItem[] = [
  {
    id: "fodwa",
    title: "Back-end Developer",
    company: "FODWA · Remote",
    date: "Apr 2025 – Present",
    description: [
      "Develop and maintain RESTful APIs using ASP.NET Core Web API, ensuring high reliability and performance.",
      "Manage and optimize SQL Server databases, writing efficient queries and improving overall backend performance.",
      "Apply Clean Code principles and code review practices to maintain code quality and system stability.",
    ],
  },
  {
    id: "freelance",
    title: "Freelance Full-Stack Developer",
    company: "Independent · Remote",
    date: "Jun 2026 – Present",
    description: [
      "Delivered full-stack freelance projects for multiple clients (e.g., yara-b.com), working concurrently alongside full-time responsibilities at FODWA.",
      "Built and delivered a production-ready Travel Booking System within 3 weeks, featuring RBAC via ASP.NET Identity and encrypted file uploads.",
    ],
    links: [
      { text: "yara-b.com", url: "https://yara-b.com" },
      { text: "Travel Booking GitHub", url: "https://github.com/fares-ma/TravelBookingSystem" },
      { text: "Live Demo", url: "http://farestravel.runasp.net/" },
    ],
  },
  {
    id: "depi",
    title: "Software Development Trainee",
    company: "Digital Egypt Pioneers Initiative (DEPI) – MCIT · Egypt",
    date: "Jun 2025 – Dec 2025",
    description: [
      "Completed a government-sponsored Software Development track under DEPI, a national initiative by the Ministry of Communications and Information Technology to build job-ready technical talent.",
      "Won 2nd place out of all program tracks in the closing software development project competition, recognized at the Round 3 Graduation & Recognition Ceremony (Feb 2026).",
    ],
    links: [
      {
        text: "View Certificates",
        url: "https://drive.google.com/drive/folders/1j5VQyK-s46uLoSUL83GOTaWrFY0HUsgV",
      },
    ],
  },
  {
    id: "link-dev",
    title: "Back-end Development Intern",
    company: "Link Development · Cairo",
    date: "Jun 2025 – Aug 2025",
    description: [
      "Developed production-ready features in a .NET 8 application following Clean Architecture patterns.",
      "Optimized database queries and implemented Redis caching strategies, reducing response latency by 25%.",
      "Increased code reusability by 40% through Generic Repository and Specification Pattern implementation.",
      "Achieved 85% unit test coverage using xUnit, Moq, and FluentAssertions in an Agile/Scrum environment.",
    ],
  },
  {
    id: "route",
    title: "Back-end Development Trainee",
    company: "ROUTE · Cairo",
    date: "Oct 2024 – May 2025",
    description: [
      "Mastered core .NET backend stack: C#, OOP, LINQ, EF Core, ASP.NET Core MVC, and RESTful API development.",
      "Built a multi-role university management system with Student and Admin dashboards with optimized queries.",
      "Collaborated in Agile team with regular code reviews, feedback sessions, and version control via Git.",
    ],
  },
];

export default function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const boxes = gsap.utils.toArray<HTMLElement>(".career-info-box");
      boxes.forEach((box) => {
        gsap.fromTo(
          box,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: box,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" className="w-full py-32 bg-[#050510] relative text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-24 flex flex-col md:flex-row md:justify-between md:items-end gap-6 border-b border-white/10 pb-10">
          <div>
            <div className="font-mono text-accent text-sm tracking-widest uppercase mb-4 block">
              ( EXPERIENCE )
            </div>
            <h2 className="font-heading text-4xl md:text-6xl font-extrabold uppercase leading-none">
              Career &amp; <span className="text-accent/80">Experience</span>
            </h2>
          </div>
          <p className="text-white/60 text-lg md:text-xl max-w-md">
            Professional roles, freelance full-stack deliveries, internships, and intensive .NET engineering tracks.
          </p>
        </div>

        <div ref={containerRef} className="relative mt-20">
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[2px] bg-white/10 -translate-x-1/2 z-0" />

          <motion.div
            className="absolute left-4 md:left-1/2 top-0 w-[2px] bg-accent -translate-x-1/2 origin-top z-0"
            style={{ height: lineHeight }}
          />

          <div className="flex flex-col gap-16 md:gap-24 relative z-10">
            {EXPERIENCES.map((exp) => (
              <div key={exp.id} className="career-info-box relative group w-full">
                <div className="hidden md:grid grid-cols-[1fr_auto_1fr] gap-x-12 lg:gap-x-20 items-start w-full">
                  <div className="text-left flex flex-col gap-2 pr-6 flex-1">
                    <h4 className="text-3xl lg:text-4xl font-extrabold text-white group-hover:text-accent transition-colors leading-tight">
                      {exp.title}
                    </h4>
                    <h5 className="text-xl lg:text-2xl font-bold text-white/70">
                      {exp.company}
                    </h5>
                    <span
                      className="text-2xl lg:text-3xl font-bold text-accent mt-1"
                      style={{ fontFamily: "var(--font-fancy)" }}
                    >
                      {exp.date}
                    </span>
                  </div>

                  <div className="flex justify-center pt-2 w-[20px] relative z-20">
                    <div className="w-4 h-4 rounded-full bg-[#050510] border-2 border-accent group-hover:bg-accent transition-colors duration-300 shadow-[0_0_10px_2px_rgba(6,182,212,0.4)]" />
                  </div>

                  <div className="flex flex-col gap-4">
                    <p className="text-white/75 text-lg leading-relaxed text-left">
                      {exp.description.join(" ")}
                    </p>
                    {exp.links && (
                      <div className="flex flex-wrap gap-4 mt-1">
                        {exp.links.map((link) => (
                          <a
                            key={`${exp.id}-${link.text}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-accent hover:text-white transition-colors text-sm font-mono focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded"
                          >
                            [ {link.text} ]
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:hidden flex flex-col gap-4 pl-8 relative">
                  <div className="absolute left-[7px] top-[10px] w-2.5 h-2.5 rounded-full bg-accent z-20" />
                  <div className="flex flex-col gap-1">
                    <span
                      className="text-2xl font-bold text-accent"
                      style={{ fontFamily: "var(--font-fancy)" }}
                    >
                      {exp.date}
                    </span>
                    <h4 className="text-2xl font-extrabold text-white">{exp.title}</h4>
                    <h5 className="text-lg text-white/55 font-semibold">{exp.company}</h5>
                  </div>
                  <p className="text-white/75 text-base leading-relaxed">
                    {exp.description.join(" ")}
                  </p>
                  {exp.links && (
                    <div className="flex flex-wrap gap-3 mt-1">
                      {exp.links.map((link) => (
                        <a
                          key={`${exp.id}-mobile-${link.text}`}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-accent hover:text-white transition-colors text-xs font-mono focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded"
                        >
                          [ {link.text} ]
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
