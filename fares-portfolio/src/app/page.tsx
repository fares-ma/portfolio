import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Services from "@/components/sections/Services";
import Experience from "@/components/sections/Experience";
import Architecture from "@/components/sections/Architecture";
import Projects from "@/components/sections/Projects";
import Graduation from "@/components/sections/Graduation";
import Marquee from "@/components/sections/Marquee";
import Achievements from "@/components/sections/Achievements";
import Contact from "@/components/sections/Contact";
import { structuredData } from "@/lib/structuredData";

export default function Home() {
  return (
    <div className="w-full flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <About />
      <Services />
      <Experience />
      <Marquee />
      <Architecture />
      <Projects />
      <Graduation />
      <Achievements />
      <Contact />
    </div>
  );
}
