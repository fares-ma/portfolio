"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useAnimationFrame, type MotionValue } from "framer-motion";

/** Frames per second of the clip. */
const FPS = 36;
/** Milliseconds for the picture to cover about two thirds of the way to the scroll position. */
const EASE = 110;
/** From this width up the landscape clip is shown, as in the `md:` styles around it. */
const WIDE = "(min-width: 768px)";

function subscribeWide(onChange: () => void) {
  const mediaQuery = window.matchMedia(WIDE);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}
const isWide = () => window.matchMedia(WIDE).matches;

interface ScrubbedVideoProps {
  src: string;
  /** The same clip framed for upright phones. */
  portraitSrc: string;
  label: string;
  /** 0 on the first frame, 1 on the last. */
  progress: MotionValue<number>;
  /** Called with the time of every frame that reaches the screen, for layers that must line up with it. */
  onFrame?: (seconds: number) => void;
  /** Called with true once the video covers its still, and with false while it loads another clip. */
  onCover?: (covered: boolean) => void;
  className?: string;
}

/** Scrolling plays the video: down runs it forwards, up runs it back. */
export default function ScrubbedVideo({ src, portraitSrc, label, progress, onFrame, onCover, className }: ScrubbedVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playhead = useRef(0);
  const shownFrame = useRef(0);
  // Browsers pick a <source> once and keep it when the screen is turned or resized. Unknown until the page is live,
  // so that a phone never starts on the landscape clip.
  const wide = useSyncExternalStore<boolean | null>(subscribeWide, isWide, () => null);

  useAnimationFrame((_, delta) => {
    const video = videoRef.current;
    if (!video?.duration) return;
    // The playhead glides on every screen refresh. The video jumps to wherever it is as soon as it can.
    const target = progress.get() * (video.duration - 0.05);
    playhead.current += (target - playhead.current) * (1 - Math.exp(-Math.min(delta, 50) / EASE));
    const frame = Math.round(playhead.current * FPS);
    if (video.seeking || frame === shownFrame.current) return;
    shownFrame.current = frame;
    // The middle of the frame, so that rounding never lands on its neighbour.
    video.currentTime = (frame + 0.5) / FPS;
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !onFrame) return;
    // A seek finishes before its frame is painted, so ask for the painted frame's own time where possible.
    if (!("requestVideoFrameCallback" in video)) {
      const element = video as HTMLVideoElement;
      const onSeeked = () => onFrame(element.currentTime);
      element.addEventListener("seeked", onSeeked);
      return () => element.removeEventListener("seeked", onSeeked);
    }
    let handle = video.requestVideoFrameCallback(function report(_, { mediaTime }) {
      onFrame(mediaTime);
      handle = video.requestVideoFrameCallback(report);
    });
    return () => video.cancelVideoFrameCallback(handle);
  }, [onFrame]);

  return (
    <video
      ref={videoRef}
      aria-label={label}
      muted
      playsInline
      preload="auto"
      src={wide === null ? undefined : wide ? src : portraitSrc}
      onLoadStart={() => {
        shownFrame.current = 0;
        onCover?.(false);
      }}
      onLoadedData={() => onCover?.(true)}
      // iOS paints no seeked frames until the video has been played once.
      onLoadedMetadata={({ currentTarget }) => {
        currentTarget.play().then(() => currentTarget.pause(), () => {});
      }}
      className={className}
    />
  );
}
