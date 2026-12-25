"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CapStop from "@/components/ui/CapStop";

interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  /** Company mark in public/images/companies, and the page it opens. */
  logo?: string;
  url?: string;
  date: string;
  description: string[];
  links?: { text: string; url: string }[];
}

const EXPERIENCES: ExperienceItem[] = [
  {
    id: "tawjeh",
    title: ".NET Leader & Mentor",
    company: "Tawjeh · Contract · Remote",
    logo: "/images/companies/tawjeh.jpg",
    url: "https://www.linkedin.com/company/tawjeh/",
    date: "Oct 2026 – Present",
    description: [
      "Lead the .NET team and mentor aspiring developers through regular sessions.",
      "Review trainees' project code and prepare learning plans, content and practice tasks.",
    ],
  },
  {
    id: "freelance",
    title: "Freelance Full-Stack Developer",
    company: "Independent · Remote",
    date: "Jun 2025 – Present",
    description: [
      "Built yara-b.com end to end: a live online store for a clothing brand, covering frontend, backend and delivery.",
      "Delivered a Travel Booking System in 3 weeks with role- and permission-based access through ASP.NET Identity, validated image uploads, and xUnit-tested booking rules that block duplicate bookings and overbooking.",
    ],
    links: [
      { text: "yara-b.com", url: "https://yara-b.com" },
      { text: "Travel Booking GitHub", url: "https://github.com/fares-ma/TravelBookingSystem" },
      { text: "Live Demo", url: "http://farestravel.runasp.net/" },
    ],
  },
  {
    id: "fodwa",
    title: "Backend Developer",
    company: "Fodwa Shop · Remote",
    logo: "/images/companies/fodwa.jpg",
    url: "https://www.linkedin.com/company/fodwashop/",
    date: "Apr 2025 – Mar 2026",
    description: [
      "Developed and maintained REST APIs with ASP.NET Core Web API in a Clean Architecture solution.",
      "Built the authentication module: JWT with refresh tokens, Google sign-in, and separate registration flows for individuals and companies.",
      "Implemented profile, file upload and lookup endpoints with FluentValidation and a consistent API response format.",
      "Managed SQL Server databases, optimized queries, and took part in code reviews.",
    ],
  },
  {
    id: "depi",
    title: "Software Development Trainee",
    company: "Digital Egypt Pioneers Initiative (DEPI) – MCIT · Egypt",
    logo: "/images/companies/depi.jpg",
    url: "https://www.linkedin.com/company/digital-egypt-pioneers-initiative-depi/",
    date: "Jun 2025 – Dec 2025",
    description: [
      "Completed the Software Development track of DEPI, a national initiative by the Ministry of Communications and Information Technology to build job-ready technical talent.",
      "Won 2nd place in the Software Development Track (Round 3) with Go Egypt, a graduation project built by a team of 6 with Angular and ASP.NET Core Web API.",
    ],
  },
  {
    id: "link-dev",
    title: "Backend Development Intern",
    company: "Link Development · Cairo",
    logo: "/images/companies/link-development.jpg",
    url: "https://www.linkedin.com/company/link-development/",
    date: "Jul 2025 – Aug 2025",
    description: [
      "Developed production-ready features in a .NET 8 application following Clean Architecture patterns.",
      "Optimized database queries and implemented Redis caching strategies, reducing response latency by 25%.",
      "Increased code reusability by 40% through Generic Repository and Specification Pattern implementation.",
      "Achieved 85% unit test coverage using xUnit, Moq, and FluentAssertions in an Agile/Scrum environment.",
    ],
  },
  {
    id: "route",
    title: "Backend Development Trainee",
    company: "ROUTE · Cairo",
    logo: "/images/companies/route.jpg",
    url: "https://www.linkedin.com/company/routeacademy/",
    date: "Oct 2024 – May 2025",
    description: [
      "Mastered core .NET backend stack: C#, OOP, LINQ, EF Core, ASP.NET Core MVC, and RESTful API development.",
      "Built a multi-role university management system with Student and Admin dashboards with optimized queries.",
      "Collaborated in Agile team with regular code reviews, feedback sessions, and version control via Git.",
    ],
  },
];

/** The company mark in black and gold, turning to its own colours when the entry is hovered. */
function CompanyLogo({ exp, className }: { exp: ExperienceItem; className: string }) {
  if (!exp.logo) return null;
  return (
    <a
      href={exp.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${exp.company.split(" · ")[0]} on LinkedIn`}
      className={`relative isolate block shrink-0 overflow-hidden rounded-2xl border border-accent/40 shadow-[0_0_24px_-6px_rgba(240,189,87,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${className}`}
    >
      <Image
        src={exp.logo}
        alt=""
        fill
        sizes="80px"
        className="object-cover grayscale transition-[filter] duration-500 group-hover:grayscale-0"
      />
      <span className="absolute inset-0 bg-accent mix-blend-multiply transition-opacity duration-500 group-hover:opacity-0" />
    </a>
  );
}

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
      // Both halves of an entry swing in from their own side, like a book opening on the gold line.
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".career-half").forEach((half) => {
          const side = Number(half.dataset.side);
          gsap.fromTo(
            half,
            { opacity: 0, xPercent: side * 22, rotationY: side * -55, transformPerspective: 1100 },
            {
              opacity: 1,
              xPercent: 0,
              rotationY: 0,
              transformOrigin: side < 0 ? "100% 50%" : "0% 50%",
              ease: "power2.out",
              scrollTrigger: { trigger: half.closest(".career-info-box"), start: "top 95%", end: "top 55%", scrub: 0.6 },
            }
          );
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" className="relative z-20 -mt-8 w-full overflow-x-clip rounded-t-[2rem] bg-[radial-gradient(ellipse_60%_40%_at_0%_45%,var(--color-wine-800),transparent),radial-gradient(ellipse_55%_35%_at_100%_85%,var(--color-wine-700),transparent)] bg-bg py-32 text-cream md:-mt-14 md:rounded-t-[3.5rem]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="relative mb-24 flex flex-col md:flex-row md:justify-between md:items-end gap-6 border-b border-cream/10 pb-10">
          <div>
            <div className="font-mono text-accent text-sm tracking-widest uppercase mb-4 block">
              ( EXPERIENCE )
            </div>
            <h2 className="font-heading text-4xl md:text-6xl font-extrabold uppercase leading-none">
              Career &amp; <span className="text-accent/80">Experience</span>
            </h2>
          </div>
          <CapStop id="experience" className="absolute -top-14 right-0 w-24 md:-top-20 md:right-8 md:w-44" />
          <p className="text-cream/60 text-lg md:text-xl max-w-md">
            Mentorship, professional roles, freelance full-stack deliveries, internships, and intensive .NET engineering tracks.
          </p>
        </div>

        <div ref={containerRef} className="relative mt-20">
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[2px] bg-cream/10 -translate-x-1/2 z-0" />

          <motion.div
            className="absolute left-4 md:left-1/2 top-0 w-[2px] bg-linear-to-b from-accent/20 to-accent -translate-x-1/2 origin-top z-0"
            style={{ height: lineHeight }}
          >
            <CapStop id="timeline" className="absolute bottom-0 left-1/2 w-10 -translate-x-1/2 translate-y-1/2 md:w-28" />
          </motion.div>

          <div className="flex flex-col gap-16 md:gap-24 relative z-10">
            {EXPERIENCES.map((exp) => (
              <div key={exp.id} className="career-info-box relative group w-full">
                <div className="hidden md:grid grid-cols-[1fr_auto_1fr] gap-x-12 lg:gap-x-20 items-start w-full">
                  <div data-side="-1" className="career-half text-left flex flex-col gap-2 pr-6 flex-1">
                    <CompanyLogo exp={exp} className="mb-3 h-20 w-20" />
                    <h3 className="text-3xl lg:text-4xl font-extrabold text-cream group-hover:text-accent transition-colors leading-tight">
                      {exp.title}
                    </h3>
                    <p className="text-xl lg:text-2xl font-bold text-cream/70">
                      {exp.company}
                    </p>
                    <span
                      className="text-2xl lg:text-3xl font-bold text-accent mt-1"
                      style={{ fontFamily: "var(--font-playfair-display), serif" }}
                    >
                      {exp.date}
                    </span>
                  </div>

                  <div className="flex justify-center pt-2 w-[20px] relative z-20">
                    <div className="w-4 h-4 rounded-full bg-bg border-2 border-accent group-hover:bg-accent transition-colors duration-300 shadow-[0_0_10px_2px_rgba(240,189,87,0.4)]" />
                  </div>

                  <div data-side="1" className="career-half flex flex-col gap-4">
                    <p className="text-cream/75 text-lg leading-relaxed text-left">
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
                            className="inline-flex items-center gap-2 text-accent hover:text-cream transition-colors text-sm font-mono focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded"
                          >
                            [ {link.text} ]
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div data-side="1" className="career-half md:hidden flex flex-col gap-4 pl-10 relative">
                  <div className="absolute left-[7px] top-[10px] w-2.5 h-2.5 rounded-full bg-accent z-20" />
                  <div className="flex flex-col gap-1">
                    <CompanyLogo exp={exp} className="mb-3 h-16 w-16" />
                    <span
                      className="text-2xl font-bold text-accent"
                      style={{ fontFamily: "var(--font-playfair-display), serif" }}
                    >
                      {exp.date}
                    </span>
                    <h3 className="text-2xl font-extrabold text-cream">{exp.title}</h3>
                    <p className="text-lg text-cream/55 font-semibold">{exp.company}</p>
                  </div>
                  <p className="text-cream/75 text-base leading-relaxed">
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
                          className="inline-flex items-center gap-2 text-accent hover:text-cream transition-colors text-xs font-mono focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded"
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
