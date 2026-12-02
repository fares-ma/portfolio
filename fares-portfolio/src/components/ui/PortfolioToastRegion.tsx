"use client";

import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/react/toast";
import { X } from "lucide-react";

export default function PortfolioToastRegion() {
  return (
    <ToastRegion
      side="bottom"
      align="end"
      className="fixed bottom-6 right-6 z-[8000] flex flex-col gap-3 w-[min(360px,calc(100vw-2rem))] pointer-events-none"
    >
      {(item) => (
        <Toast className="pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border border-white/15 bg-[#0a0515]/95 px-5 py-4 text-white shadow-2xl backdrop-blur-xl transition-[opacity,transform] duration-200 data-starting-style:translate-y-2 data-starting-style:opacity-0 data-ending-style:translate-y-2 data-ending-style:opacity-0 data-[type=success]:border-accent/60 data-[type=error]:border-red-400/60">
          <div className="flex flex-col gap-1 min-w-0">
            <ToastTitle className="font-heading text-sm font-bold text-white" />
            <ToastDescription className="text-xs text-white/75 leading-relaxed" />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {item.action && (
              <ToastAction className="rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-[#050510] hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" />
            )}
            <ToastClose
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </ToastClose>
          </div>
        </Toast>
      )}
    </ToastRegion>
  );
}
