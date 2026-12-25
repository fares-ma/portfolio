import { motion, type MotionStyle, type MotionValue } from "framer-motion";
import type { CapStopId } from "@/lib/capStops";

interface CapStopProps {
  id: CapStopId;
  /** Placement and width. The cap is drawn as wide as this box, around its centre. */
  className: string;
  /** From 0 to 1, how far the cap has come here from the stop before. Without it, scrolling past decides. */
  arrival?: MotionValue<number>;
}

/** An empty spot that the travelling graduation cap comes to rest in. */
export default function CapStop({ id, className, arrival }: CapStopProps) {
  return (
    <motion.span
      aria-hidden="true"
      data-cap-stop={id}
      // The cap reads it on every frame.
      style={arrival && ({ "--arrival": arrival } as MotionStyle)}
      className={`pointer-events-none block aspect-square ${className}`}
    />
  );
}
