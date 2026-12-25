"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandSeparator,
} from "@ui-sdk/react/command";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import { toast } from "@ui-sdk/react/toast";
import {
  Award,
  Boxes,
  Briefcase,
  Code2,
  Copy,
  FileDown,
  FolderGit2,
  Mail,
  Search,
  X,
} from "lucide-react";
import { prefersReducedMotion } from "@/lib/motion";

const navLinks = [
  { id: "services", name: "Services", href: "#services", icon: Code2 },
  { id: "experience", name: "Experience", href: "#experience", icon: Briefcase },
  { id: "architecture", name: "Architecture", href: "#architecture", icon: Boxes },
  { id: "projects", name: "Projects", href: "#works", icon: FolderGit2 },
  { id: "achievements", name: "Achievements", href: "#achievements", icon: Award },
  { id: "contact", name: "Contact", href: "#contact", icon: Mail },
] as const;

const quickActions = [
  { id: "download-cv", label: "Download CV", icon: FileDown },
  { id: "copy-email", label: "Copy Email", icon: Copy },
] as const;

type NavbarProps = {
  onNavigate?: (href: string) => void;
};

export default function Navbar({ onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function navigateTo(href: string) {
    if (onNavigate) {
      onNavigate(href);
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    } else {
      window.location.hash = href;
    }
  }

  function handleCommandAction(value: string) {
    setPaletteOpen(false);
    const section = navLinks.find((item) => item.id === value);
    if (section) {
      navigateTo(section.href);
      return;
    }
    if (value === "download-cv") {
      window.open("/cv.pdf", "_blank", "noopener,noreferrer");
      toast.info("Opening CV", { description: "Fares Mohamed — Resume PDF" });
      return;
    }
    if (value === "copy-email") {
      navigator.clipboard?.writeText("farsagwa9@gmail.com").catch(() => {});
      toast.success("Email copied", { description: "farsagwa9@gmail.com" });
    }
  }

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 w-full px-6 md:px-10 pt-6 md:pt-7 z-[5000] flex justify-end items-start pointer-events-none transition-transform duration-500 will-change-transform"
    >
      <div className="flex items-center gap-3 md:gap-5 xl:gap-8 relative z-[5001] pointer-events-auto">
        <nav
          aria-label="Primary navigation"
          className={`hidden xl:flex gap-5 2xl:gap-8 items-center transition-all duration-500 transform ${
            scrolled
              ? "invisible opacity-0 -translate-y-10 pointer-events-none"
              : "opacity-100 translate-y-0"
          }`}
        >
          {navLinks.map((link, index) => (
            <Link
              key={link.id}
              href={link.href}
              className="group relative text-cream/90 hover:text-accent text-base 2xl:text-xl font-bold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded"
            >
              <span className="overflow-hidden h-[1.2em] block leading-[1.2em]">
                <span className="block transition-transform duration-300 group-hover:-translate-y-full font-heading">
                  {link.name}
                  {index < navLinks.length - 1 && <span aria-hidden="true">,</span>}
                </span>
                <span aria-hidden="true" className="block transition-transform duration-300 group-hover:-translate-y-full text-accent font-heading">
                  {link.name}
                  {index < navLinks.length - 1 ? "," : ""}
                </span>
              </span>
            </Link>
          ))}
        </nav>

        <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
          <DialogTrigger
            shortcut="mod+k"
            aria-label="Command Palette"
            className="inline-flex items-center gap-2 h-12 px-4 rounded-full bg-wine-950/70 backdrop-blur-md border border-cream/20 text-cream/90 hover:bg-wine-800/80 hover:border-accent/60 transition-colors font-mono text-xs uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Search className="w-4 h-4 text-accent" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <DialogShortcut className="hidden sm:inline-flex items-center rounded bg-cream/10 px-1.5 py-0.5 text-[11px] text-cream/80" />
          </DialogTrigger>
          <DialogBackdrop className="fixed inset-0 z-[6000] bg-bg/75 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0" />
          <DialogContent className="fixed left-1/2 top-[12vh] z-[6001] w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-cream/15 bg-wine-900 p-0 text-cream shadow-2xl overflow-hidden transition-[opacity,transform] duration-200 data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95">
            <div className="flex items-center justify-between border-b border-cream/10 px-5 py-3">
              <DialogTitle className="font-mono text-xs uppercase tracking-widest text-accent">
                Command Palette
              </DialogTitle>
              <DialogClose
                aria-label="Close Command Palette"
                className="rounded-lg p-1.5 text-cream/70 hover:bg-cream/10 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </DialogClose>
            </div>
            <Command onAction={handleCommandAction} className="flex flex-col">
              <div className="flex items-center gap-3 border-b border-cream/10 px-5 py-3">
                <Search className="w-4 h-4 text-cream/50 shrink-0" aria-hidden="true" />
                <CommandInput
                  aria-label="Filter commands"
                  placeholder="Jump to a section or run an action..."
                  className="w-full bg-transparent text-sm text-cream placeholder:text-cream/60 focus:outline-none"
                />
              </div>
              <CommandEmpty className="px-5 py-6 text-center text-sm text-cream/60">
                No matching commands found.
              </CommandEmpty>
              <CommandList className="max-h-[min(420px,65vh)] overflow-y-auto p-2">
                <CommandGroup>
                  <CommandGroupLabel className="px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-cream/60">
                    Sections
                  </CommandGroupLabel>
                  {navLinks.map((link) => (
                    <CommandItem
                      key={link.id}
                      value={link.id}
                      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-cream/85 data-highlighted:bg-accent/15 data-highlighted:text-cream cursor-pointer"
                    >
                      <CommandItemIcon className="text-accent">
                        <link.icon className="w-4 h-4" />
                      </CommandItemIcon>
                      <span>{link.name}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandSeparator className="my-1.5 h-px bg-cream/10" />
                <CommandGroup>
                  <CommandGroupLabel className="px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-cream/60">
                    Quick Actions
                  </CommandGroupLabel>
                  {quickActions.map((action) => (
                    <CommandItem
                      key={action.id}
                      value={action.id}
                      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-cream/85 data-highlighted:bg-accent/15 data-highlighted:text-cream cursor-pointer"
                    >
                      <CommandItemIcon className="text-accent">
                        <action.icon className="w-4 h-4" />
                      </CommandItemIcon>
                      <span>{action.label}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </DialogContent>
        </Dialog>

        <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
          <DialogTrigger
            aria-label="Site Menu"
            className="relative flex flex-col justify-center items-center w-12 h-12 rounded-full bg-wine-950/70 backdrop-blur-md border border-cream/20 hover:bg-wine-800/80 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span
              className={`block w-5 h-[2px] bg-cream transition-all duration-300 ${
                menuOpen ? "rotate-45 translate-y-[4px]" : "-translate-y-1"
              }`}
            />
            <span
              className={`block w-5 h-[2px] bg-cream transition-all duration-300 ${
                menuOpen ? "-rotate-45 -translate-y-[4px]" : "translate-y-1"
              }`}
            />
          </DialogTrigger>
          <DialogBackdrop className="fixed inset-0 z-[6000] bg-bg/95 backdrop-blur-md transition-opacity duration-300 data-starting-style:opacity-0 data-ending-style:opacity-0" />
          <DialogContent className="fixed inset-0 z-[6001] flex flex-col justify-center items-center bg-linear-to-br from-bg via-wine-900 to-wine-700 text-cream transition-[opacity,transform] duration-300 data-starting-style:opacity-0 data-starting-style:translate-y-4 data-ending-style:opacity-0 data-ending-style:translate-y-4">
            <DialogTitle className="sr-only">Site Menu</DialogTitle>
            <DialogClose
              aria-label="Dismiss Menu"
              className="fixed top-6 right-6 md:top-7 md:right-10 flex items-center justify-center w-12 h-12 rounded-full bg-cream/10 border border-cream/20 text-cream hover:bg-cream/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </DialogClose>
            <nav aria-label="Fullscreen navigation" className="flex flex-col gap-6 text-center">
              {navLinks.map((link) => (
                <Link
                  key={link.id}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block text-5xl md:text-7xl font-extrabold font-heading uppercase text-cream hover:text-accent transition-colors focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent rounded"
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
