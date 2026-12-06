import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import { getColors } from "../../getColors";

/**
 * A thin gradient bar at the top of the page that shows reading progress.
 * Purely decorative, so it is hidden from screen readers.
 */
export default function ScrollProgress({ isDark = true }) {
  const colors = getColors(isDark);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      const value = scrollable > 0 ? (doc.scrollTop / scrollable) * 100 : 0;
      setProgress(Math.min(100, Math.max(0, value)));
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <Box
      aria-hidden
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1300,
        height: 3,
        pointerEvents: "none",
        background: "transparent",
      }}
    >
      <Box
        sx={{
          width: `${progress}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${colors.accentSolid}, ${colors.accent}, ${colors.accentAlt})`,
          boxShadow: `0 0 12px ${colors.accent}66`,
          transition: "width 80ms linear",
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        }}
      />
    </Box>
  );
}
