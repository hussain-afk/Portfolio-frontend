import { useContext, useEffect, useRef, useState } from "react";
import { Box, Container, Typography } from "@mui/material";
import {
  RocketLaunchRounded,
  WorkspacePremiumOutlined,
  ConstructionOutlined,
  CodeRounded,
} from "@mui/icons-material";
import { Context } from "../../../context/Context.jsx";
import { getColors } from "../../getColors";
import site from "../../../config/site.js";

const useCountUp = (target, active) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return undefined;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const frame = requestAnimationFrame(() => setValue(target));
      return () => cancelAnimationFrame(frame);
    }

    let frame = 0;
    const startedAt = performance.now();
    const duration = 1100;

    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active]);

  return value;
};

function StatItem({ item, active, colors, isDark, showDivider }) {
  const value = useCountUp(item.value, active);
  const Icon = item.icon;

  return (
    <Box
      role="listitem"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.75,
        px: { xs: 2, sm: 2.5 },
        py: { xs: 2.25, sm: 2.75 },
        borderLeft: showDivider ? `1px solid ${colors.border}` : "none",
        "@media (max-width: 599px)": { borderLeft: "none" },
      }}
    >
      <Box
        aria-hidden
        sx={{
          display: "grid",
          placeItems: "center",
          width: 44,
          height: 44,
          flexShrink: 0,
          borderRadius: "12px",
          color: colors.accent,
          background: isDark ? "rgba(96,165,250,0.10)" : "rgba(37,99,235,0.08)",
          "& svg": { fontSize: 22 },
        }}
      >
        <Icon />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          component="p"
          sx={{
            color: colors.text,
            fontSize: { xs: 24, sm: 28 },
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.8px",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value}
          {item.suffix || ""}
        </Typography>
        <Typography sx={{ mt: 0.25, color: colors.muted, fontSize: 13, fontWeight: 500 }}>
          {item.label}
        </Typography>
      </Box>
    </Box>
  );
}

export default function Stats({ isDark = true }) {
  const colors = getColors(isDark);
  const { projects = [], certificates = [], inWorkingProjects = [] } = useContext(Context) || {};
  const ref = useRef(null);
  const [active, setActive] = useState(
    () => typeof window !== "undefined" && !("IntersectionObserver" in window)
  );

  useEffect(() => {
    const node = ref.current;
    if (!node || active) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [active]);

  const stats = [
    { label: "Projects shipped", value: projects.length, suffix: "+", icon: RocketLaunchRounded },
    { label: "Certifications", value: certificates.length, suffix: "", icon: WorkspacePremiumOutlined },
    { label: "In progress", value: inWorkingProjects.length, suffix: "", icon: ConstructionOutlined },
    { label: "Technologies", value: site.technologies.length, suffix: "+", icon: CodeRounded },
  ];

  return (
    <Box id="highlights" sx={{ scrollMarginTop: 90, pb: { xs: 2, md: 3 } }}>
      <Container maxWidth="lg" sx={{ px: { xs: 2.5, sm: 3 } }}>
        <Box
          ref={ref}
          role="list"
          aria-label="Portfolio highlights"
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
            borderRadius: "20px",
            background: colors.card,
            border: `1px solid ${colors.border}`,
            boxShadow: isDark
              ? "0 18px 48px rgba(0,0,0,0.24)"
              : "0 18px 48px rgba(15,23,42,0.07)",
            overflow: "hidden",
          }}
        >
          {stats.map((item, index) => (
            <StatItem
              key={item.label}
              item={item}
              active={active}
              colors={colors}
              isDark={isDark}
              showDivider={index > 0}
            />
          ))}
        </Box>
      </Container>
    </Box>
  );
}
