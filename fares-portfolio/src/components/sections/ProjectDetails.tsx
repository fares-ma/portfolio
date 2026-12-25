"use client";

import { BookOpen, X } from "lucide-react";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import { GithubIcon } from "@/components/ui/Icons";
import type { ProjectItem } from "@/lib/projects";

const headingClass = "font-mono text-sm uppercase tracking-widest text-accent";

/** Opens a window with the problem behind a project, how it was solved, and what it is built with. */
export default function ProjectDetails({
  project,
  details,
}: {
  project: ProjectItem;
  details: NonNullable<ProjectItem["details"]>;
}) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label={`Project details: ${project.title}`}
        className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-accent/70 text-accent hover:bg-accent hover:border-accent hover:text-bg transition-all duration-300 font-mono text-sm shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <BookOpen className="w-4 h-4" aria-hidden="true" />
        Project details
      </DialogTrigger>
      <DialogBackdrop className="fixed inset-0 z-[6000] bg-bg/75 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0" />
      <DialogContent initialFocus="content" className="fixed left-1/2 top-1/2 z-[6001] flex max-h-[86dvh] w-[min(760px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-accent/35 bg-wine-900 p-0 text-cream shadow-2xl outline-none transition-[opacity,transform] duration-300 data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95">
        <div className="flex items-start justify-between gap-4 border-b border-cream/10 px-6 py-5 md:px-9 md:py-7">
          <DialogTitle className="font-heading text-2xl font-bold leading-tight md:text-3xl">{project.title}</DialogTitle>
          <DialogClose
            aria-label="Close project details"
            className="-mr-2 shrink-0 rounded-lg p-2 text-cream/70 hover:bg-cream/10 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </DialogClose>
        </div>

        {/* Lenis would scroll the page behind instead */}
        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-7 md:px-9 md:py-8">
          <h3 className={headingClass}>The problem</h3>
          <p className="mt-3 text-lg leading-relaxed text-cream/85 md:text-xl">{details.problem}</p>

          <h3 className={`${headingClass} mt-9`}>The solution</h3>
          <ul className="mt-4 flex flex-col gap-4">
            {details.solution.map((point) => (
              <li key={point} className="flex gap-4 leading-relaxed text-cream/75">
                <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>

          <h3 className={`${headingClass} mt-9`}>Technologies</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.techString.split(" · ").map((tech) => (
              <li key={tech} className="rounded-full border border-cream/15 bg-cream/5 px-3.5 py-1.5 font-mono text-xs text-cream/85 sm:text-sm">
                {tech}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-cream/10 px-6 py-5 md:px-9">
          {project.links.map((link) => (
            <a
              key={link.text}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-full border border-cream/15 bg-cream/5 px-5 py-2.5 font-mono text-sm text-cream transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {link.text.includes("GitHub") && <GithubIcon className="w-4 h-4" />}
              {link.text} →
            </a>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
