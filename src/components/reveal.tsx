import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  /** Stagger delay in ms — use index * step for one-by-one reveals. */
  delay?: number;
  /** Direction the element travels in from. Default: up. */
  from?: "up" | "down" | "left" | "right" | "none";
  className?: string;
};

const HIDDEN: Record<NonNullable<RevealProps["from"]>, string> = {
  up: "opacity-0 translate-y-8",
  down: "opacity-0 -translate-y-8",
  left: "opacity-0 translate-x-8",
  right: "opacity-0 -translate-x-8",
  none: "opacity-0",
};

/**
 * Fades + slides its children in the first time they scroll into view.
 * Honors prefers-reduced-motion (shows instantly, no motion).
 */
export function Reveal({ children, delay = 0, from = "up", className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        "transition-all duration-700 ease-out will-change-transform motion-reduce:transition-none",
        shown ? "opacity-100 translate-x-0 translate-y-0" : HIDDEN[from],
        className,
      )}
    >
      {children}
    </div>
  );
}
