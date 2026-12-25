"use client";

import { motion } from "framer-motion";
import CapStop from "@/components/ui/CapStop";

const ACHIEVEMENTS = [
  {
    id: "01",
    shade: "bg-wine-900",
    title: "🏆 2nd Place — DEPI Competition",
    description:
      "Won 2nd place in the Software Development Track of the Digital Egypt Pioneers Initiative (MCIT) with Go Egypt, a graduation project built by a team of 6 with Angular and ASP.NET Core Web API — recognized at the Round 3 Graduation & Recognition Ceremony (Feb 2026).",
  },
  {
    id: "02",
    shade: "bg-wine-700",
    title: "🌍 ECPC Competitor (Aug 2026)",
    description:
      "Competitive Programmer at ECPC (Egyptian Collegiate Programming Contest), August 2026 — strengthening algorithmic problem-solving and data structures skills through national-level competitive programming.",
    link: { text: "icpc.global", url: "https://icpc.global/" },
  },
  {
    id: "03",
    shade: "bg-wine-600",
    title: "🎓 CS Graduate — New Cairo Academy",
    description:
      "Bachelor of Computer Science (Oct 2022 – Jul 2026), GPA: 3.1. Led a 5-person team on a university software project to a 100% grade, and led backend development in a 7-member graduation project team (IES).",
  },
];

export default function Achievements() {
  return (
    <section id="achievements" className="w-full py-32 bg-cream relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="relative mb-16 md:mb-24">
          <CapStop id="achievements" className="absolute top-1/2 right-0 w-24 -translate-y-1/2 md:right-[8%] md:w-52 md:-translate-y-[70%]" />
          <motion.div
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            whileInView={{ clipPath: "inset(0 0% 0 0)" }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono text-wine-600 text-sm tracking-widest uppercase mb-6 inline-block"
          >
            ( ACHIEVEMENTS )
          </motion.div>

          <h2 className="font-heading text-4xl md:text-5xl font-bold text-bg flex flex-wrap gap-2">
            {"Milestones /".split(" ").map((word, i) => (
              <span key={`${word}-${i}`} className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: "100%", opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ACHIEVEMENTS.map((achievement, index) => (
            <motion.div
              key={achievement.id}
              // Dealt from one pile in the middle.
              initial={{ opacity: 0, x: `${(1 - index) * 75}%`, y: 160, rotate: (index - 1) * 16 }}
              whileInView={{ opacity: 1, x: "0%", y: 0, rotate: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ type: "spring", stiffness: 70, damping: 15, delay: index * 0.12 }}
              whileHover={{ y: -4 }}
              className={`group relative ${achievement.shade} border border-transparent p-8 rounded-2xl transition-colors duration-300 hover:border-accent flex flex-col h-full`}
            >
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[1px] bg-accent opacity-0 group-hover:opacity-100 group-hover:shadow-[0_0_20px_rgba(240,189,87,0.5)] transition-opacity duration-300" />

              <div className="font-mono text-accent text-sm mb-6">( {achievement.id} )</div>
              <h3 className="font-heading text-xl font-bold text-cream mb-4 leading-relaxed">
                {achievement.title}
              </h3>
              <p className="text-cream/80 leading-relaxed mb-8 flex-grow">
                {achievement.description}
              </p>

              {achievement.link && (
                <a
                  href={achievement.link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto text-accent hover:text-cream transition-colors font-mono text-sm inline-flex focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded"
                >
                  [ {achievement.link.text} ]
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
