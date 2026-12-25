"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { motion, useScroll, useTransform } from "framer-motion";
import CapStop from "@/components/ui/CapStop";
import { GithubIcon, LinkedinIcon, EmailIcon } from "@/components/ui/Icons";
import { LOADER_OPENING } from "@/components/ui/Loader";
import ScrubbedVideo from "@/components/ui/ScrubbedVideo";
import SplitTitle from "@/components/ui/SplitTitle";
import { prefersReducedMotion, useReducedMotion } from "@/lib/motion";
import { silhouetteAt } from "@/lib/silhouette";

const VIDEO_ALT = "Fares in a graduation gown, reading in a dark hall as gold light rises from the open book, gathers into a graduation cap and carries it up";
/** The upright clip for phones is taller and narrower than the frame that the layers are laid out in. */
const PICTURE = "absolute inset-0 h-full w-full object-cover max-md:top-[-38.65%] max-md:left-[36.98%] max-md:h-[154.6%] max-md:w-[48.92%]";

/** The next section slides over the last screen of this one, so the story takes 2.6 of its 3.6 screens of scrolling. */
const STORY = 2.6 / 3.6;
/** Point in the story where the video reaches its last frame. */
const VIDEO_END = 0.72;
/** When the cap comes down into the page, after it has left the top of the video. */
const FLIGHT = [0.67, 0.88];

const socials = [
  { name: "GitHub", href: "https://github.com/fares-ma", icon: GithubIcon },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/fares-mohamed-dotnet/", icon: LinkedinIcon },
  { name: "Email Fares Mohamed", href: "mailto:farsagwa9@gmail.com", icon: EmailIcon },
];

export default function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [covered, setCovered] = useState(false);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const progress = useTransform(scrollYProgress, (value) => (reducedMotion ? 0 : Math.min(1, value / STORY)));
  // The lights go down as the next section comes up.
  const dusk = useTransform(scrollYProgress, [0, 0.68, 0.94, 1], [0, 0, 1, 1]);
  const darkness = useTransform(dusk, (value) => (reducedMotion ? 0 : value * 0.88));
  const videoProgress = useTransform(progress, [0, VIDEO_END], [0, 1]);
  const copyOpacity = useTransform(progress, [0, 0.05, 0.18, 1], [1, 1, 0, 0]);
  const copyY = useTransform(progress, [0, 0.05, 0.2, 1], [0, 0, -70, -70]);
  const copyVisibility = useTransform(progress, (value) => (value > 0.18 ? "hidden" : "visible"));
  const nameX = useTransform(progress, [0, 0.3, 1], ["0cqw", "-6cqw", "-6cqw"]);
  // Gone before the cap takes shape and rises through it.
  const nameOpacity = useTransform(progress, [0, 0.12, 0.26, 1], [1, 1, 0, 0]);
  // Follows the light in the video, which calms down again once the cap has left.
  const bookPower = useTransform(progress, [0, 0.07, 0.28, 0.57, VIDEO_END, 1], [0.1, 0.1, 1, 1, 0.34, 0.34]);
  const bookLight = useTransform(() => bookPower.get() * (1 - dusk.get()));
  const flown = useTransform(progress, FLIGHT, [0, 1]);

  // Keeps the cut-out for the head on the head while the camera pushes in, and the name still inside it.
  const trackSilhouette = useCallback((seconds: number) => {
    const { mask, content } = silhouetteAt(seconds);
    if (maskRef.current) maskRef.current.style.transform = mask;
    if (nameRef.current) nameRef.current.style.transform = content;
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let entrance: gsap.core.Timeline | undefined;
    const ctx = gsap.context(() => {
      entrance = gsap
        .timeline({ paused: !document.body.classList.contains("loaded") })
        .fromTo(".hero-frame", { scale: 1.12 }, { scale: 1, duration: 2.8, ease: "power2.out" }, 0.3)
        .fromTo(
          ".hero-name-char",
          { yPercent: 115 },
          { yPercent: 0, stagger: 0.04, duration: 1.3, ease: "power4.out" },
          0.8
        )
        .fromTo(
          ".hero-copy-item",
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, stagger: 0.09, duration: 1, ease: "power3.out" },
          1.3
        );
    }, containerRef);
    const enter = () => entrance?.play();
    window.addEventListener(LOADER_OPENING, enter);
    return () => {
      window.removeEventListener(LOADER_OPENING, enter);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="hero"
      className={`relative w-full bg-bg ${reducedMotion ? "h-svh" : "-mb-[100svh] h-[460svh]"}`}
    >
      <div className="sticky top-0 h-svh overflow-hidden [container-type:size]">
        {/* The video's own frame, covering the screen, so the layers in it line up with the picture */}
        <div className="hero-frame absolute top-(--fy) left-(--fx) h-(--fh) w-(--fw) [--fh:calc(var(--fw)/1.7778)] [--fw:calc(var(--pw)*2.0444)] [--fx:calc(50cqw-var(--pw)*1.256)] [--fy:calc(30cqh-var(--pw)*0.0889)] [--pw:max(100cqw,56.25cqh)] md:[--fw:max(100cqw,177.78cqh)] md:[--fx:calc((100cqw-var(--fw))*0.64)] md:[--fy:calc((100cqh-var(--fh))*0.2)]">
          {/* Only until the video is up, so that the still never shows round a moving picture */}
          <picture className={covered && !reducedMotion ? "invisible" : undefined}>
            <source media="(min-width: 768px)" srcSet="/images/graduation.webp" />
            <img src="/images/graduation-portrait.webp" alt={reducedMotion ? VIDEO_ALT : ""} fetchPriority="high" className={PICTURE} />
          </picture>
          {!reducedMotion && (
            <ScrubbedVideo
              src="/videos/graduation.mp4"
              portraitSrc="/videos/graduation-portrait.mp4"
              label={VIDEO_ALT}
              progress={videoProgress}
              onFrame={trackSilhouette}
              onCover={setCovered}
              className={PICTURE}
            />
          )}

          <motion.div className="absolute inset-0" style={{ opacity: nameOpacity }}>
            <div
              ref={maskRef}
              className="absolute inset-0 origin-top-left md:[mask-image:url(/images/hero-behind-mask.webp)] md:[mask-size:100%_100%]"
            >
              <div ref={nameRef} className="absolute inset-0 origin-top-left">
                <motion.h1
                  className="absolute top-[calc(13cqh-var(--fy))] left-[calc(-1*var(--fx))] w-[100cqw] text-center font-heading text-[20.5cqw] leading-[0.86] font-bold tracking-[-0.045em] whitespace-nowrap text-cream uppercase md:top-[calc(8.8cqh-var(--fy))] md:text-[12.4cqw]"
                  style={{ x: nameX }}
                >
                  {["Fares", "Mohamed"].map((word, index) => (
                    <span key={word} className="-mx-[0.08em] overflow-clip px-[0.08em] max-md:block md:inline-block">
                      {index > 0 && <span className="max-md:hidden">&nbsp;</span>}
                      <SplitTitle text={word} charClassName="hero-name-char" />
                    </span>
                  ))}
                </motion.h1>
              </div>
            </div>
          </motion.div>

          {!reducedMotion && (
            <>
              <motion.span data-cap-light aria-hidden="true" className="absolute top-[86%] left-[50%]" style={{ opacity: bookLight }} />
              {/* Out of sight above the spot where the cap in the video leaves the picture */}
              <CapStop id="aloft" className="absolute top-[calc(-20cqh-var(--fy))] left-[60%] w-[17%] -translate-1/2 md:left-[47%] md:w-[18%]" />
            </>
          )}
        </div>

        <motion.div className="absolute inset-0 bg-bg" style={{ opacity: darkness }} />
        <div className="absolute inset-x-0 bottom-0 h-[12%] bg-linear-to-t from-bg to-transparent" />
        {/* Shade for the words, which goes with them so that it never dims the light of the book */}
        <motion.div className="absolute inset-0" style={{ opacity: copyOpacity }}>
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-bg via-bg/70 to-transparent md:h-1/2 md:via-bg/40" />
          <div className="absolute bottom-0 left-0 h-3/5 w-1/2 bg-[radial-gradient(ellipse_at_0%_80%,#0d0507cc,transparent_70%)] max-md:hidden" />
        </motion.div>

        <motion.div
          className="absolute inset-x-[5%] bottom-[6svh] md:right-auto md:bottom-[9svh] md:left-[4%]"
          style={{ opacity: copyOpacity, y: copyY, visibility: copyVisibility }}
        >
          <p className="hero-copy-item font-heading text-[1.7rem] leading-tight font-medium text-cream md:text-4xl">
            Backend .NET Developer
          </p>
          <p className="hero-copy-item mt-2 text-base text-cream/75 md:text-lg">
            Based in Egypt, available for work &amp; freelance.
          </p>
          <div className="hero-copy-item mt-6 flex flex-wrap items-center gap-3 md:mt-8">
            <a
              href="/cv.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-accent px-7 py-3.5 font-semibold text-bg transition-[background-color,box-shadow] duration-300 hover:bg-[#ffd98a] hover:shadow-[0_0_34px_#f0bd5766] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Download CV
            </a>
            <a
              href="#contact"
              className="rounded-full border border-accent/70 bg-bg/40 px-7 py-3.5 font-semibold text-accent backdrop-blur-sm transition-colors duration-300 hover:border-cream hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Contact me
            </a>
          </div>
          <div className="hero-copy-item mt-6 flex gap-5 md:mt-8">
            {socials.map(({ name, href, icon: Icon }) => (
              <a
                key={name}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                aria-label={name}
                className="-m-2 rounded p-2 text-cream/70 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
              >
                <Icon className="h-6 w-6" />
              </a>
            ))}
          </div>
        </motion.div>

        {!reducedMotion && (
          <>
            <motion.div
              className="absolute right-[4%] bottom-[9svh] max-md:hidden"
              style={{ opacity: copyOpacity }}
              aria-hidden="true"
            >
              <div className="hero-copy-item flex items-center gap-4 text-sm text-cream/70">
                Scroll to light the book
                <span className="h-14 w-px bg-linear-to-b from-accent to-transparent" />
              </div>
            </motion.div>

            <CapStop
              id="hero"
              arrival={flown}
              className="absolute top-[19cqh] left-[47%] w-[min(49cqw,27cqh)] -translate-1/2 md:top-[46cqh] md:left-[31cqw] md:w-[min(62cqw,44cqh)]"
            />
          </>
        )}
      </div>
    </section>
  );
}
