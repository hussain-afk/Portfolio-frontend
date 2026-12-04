import { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";

const prefersReducedMotion = () => {
  if (typeof window === "undefined") return true;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
};

const supportsObserver = () => typeof window !== "undefined" && "IntersectionObserver" in window;

/**
 * Fades + lifts its children into view the first time they are scrolled to.
 * Falls back to "always visible" when IntersectionObserver is missing or the
 * visitor prefers reduced motion.
 */
export default function Reveal({
  children,
  delay = 0,
  y = 18,
  once = true,
  sx,
  ...props
}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => prefersReducedMotion() || !supportsObserver());

  useEffect(() => {
    const node = ref.current;
    if (!node || shown) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setShown(false);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once, shown]);

  return (
    <Box
      ref={ref}
      sx={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : `translateY(${y}px)`,
        transition: `opacity 650ms ease ${delay}ms, transform 650ms cubic-bezier(0.2, 0.7, 0.2, 1) ${delay}ms`,
        willChange: shown ? "auto" : "opacity, transform",
        "@media (prefers-reduced-motion: reduce)": {
          opacity: 1,
          transform: "none",
          transition: "none",
        },
        ...sx,
      }}
      {...props}
    >
      {children}
    </Box>
  );
}
