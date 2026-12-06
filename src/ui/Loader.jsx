import { useEffect, useRef, useState } from "react";
import { Box, Typography } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import { getColors } from "./getColors.js";
import avatar from "../assets/myProfile.png";

/**
 * Full-screen loading screen for the portfolio.
 *
 * Usage:   <Loader loading={loading} isDark={isDark} />
 *
 * - Shows while `loading` is true, then fades out and removes itself.
 * - `minDuration` (ms): it stays at least this long, so it never flashes for a split second.
 *   Use 0 if you want it to leave the moment the data is ready.
 * - Page scrolling is locked while it is visible.
 * - Respects "reduce motion" (the animations stop) and is announced to screen readers.
 */

const FADE_MS = 500; // how long the fade-out takes

/* ------------------------------------------------------------------ */
/* Animations                                                           */
/* ------------------------------------------------------------------ */

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const breathe = keyframes`
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.035); }
`;

const slide = keyframes`
  0%   { transform: translateX(-110%); }
  100% { transform: translateX(280%); }
`;

const bounce = keyframes`
  0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
  40%           { transform: translateY(-3px); opacity: 1; }
`;

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

// Every animation is switched off for people who prefer reduced motion
const still = { "@media (prefers-reduced-motion: reduce)": { animation: "none" } };

/* ------------------------------------------------------------------ */
/* Component                                                            */
/* ------------------------------------------------------------------ */

export default function Loader({ loading = true, isDark = true, minDuration = 600 }) {
  const colors = getColors(isDark);

  const [mounted, setMounted] = useState(true); // is the screen on the page?
  const [leaving, setLeaving] = useState(false); // is it fading out?
  const [avatarFailed, setAvatarFailed] = useState(false); // photo could not load: show initials
  const startedAt = useRef(0);

  // Show while loading. When loading ends: wait for the minimum time, fade out, then remove.
  useEffect(() => {
    if (loading) {
      startedAt.current = Date.now();
      return undefined;
    }

    const remaining = Math.max(0, minDuration - (Date.now() - startedAt.current));
    const fadeTimer = setTimeout(() => setLeaving(true), remaining);
    const removeTimer = setTimeout(() => setMounted(false), remaining + FADE_MS);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, [loading, minDuration]);

  // Do not let the page scroll behind the loader
  useEffect(() => {
    if (!mounted) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <Box
      role="status"
      aria-live="polite"
      aria-busy={!leaving}
      sx={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        background: colors.bg,
        color: colors.text,
        opacity: leaving ? 0 : 1,
        pointerEvents: leaving ? "none" : "auto",
        transition: `opacity ${FADE_MS}ms ease`,
      }}
    >
      {/* Green ambient light */}
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: isDark
            ? "radial-gradient(600px 420px at 50% 16%, rgba(43,255,136,0.10), transparent 68%)"
            : "radial-gradient(600px 420px at 50% 16%, rgba(43,255,136,0.16), transparent 68%)",
        }}
      />

      {/* Fine grid, faded at the edges */}
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: 0.5,
          backgroundImage: `linear-gradient(${colors.border} 1px, transparent 1px), linear-gradient(90deg, ${colors.border} 1px, transparent 1px)`,
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(circle at 50% 42%, #000 0%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 42%, #000 0%, transparent 72%)",
        }}
      />

      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          px: 3,
          animation: `${fadeUp} 600ms ease both`,
          ...still,
        }}
      >
        {/* Avatar tile with a rotating green edge */}
        <Box sx={{ position: "relative", width: 112, height: 112, display: "grid", placeItems: "center", mb: 3.5 }}>
          <Box
            aria-hidden
            sx={{
              position: "absolute",
              inset: -3,
              borderRadius: "31px",
              padding: "2px",
              background: `conic-gradient(from 0deg, transparent 0 38%, ${colors.accent} 55%, ${colors.accentAlt} 68%, transparent 80%)`,
              WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              animation: `${spin} 3s linear infinite`,
              ...still,
            }}
          />

          <Box
            aria-hidden
            sx={{
              display: "grid",
              placeItems: "center",
              width: 96,
              height: 96,
              overflow: "hidden",
              borderRadius: "26px",
              color: colors.accent,
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: "-1px",
              background: colors.cardGradient,
              border: `1px solid ${colors.border}`,
              boxShadow: colors.glow,
              animation: `${breathe} 2.4s ease-in-out infinite`,
              ...still,
            }}
          >
            {avatarFailed ? (
              "MH"
            ) : (
              <Box
                component="img"
                src={avatar}
                alt=""
                draggable={false}
                decoding="async"
                onError={() => setAvatarFailed(true)}
                sx={{
                  display: "block",
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center top",
                  userSelect: "none",
                }}
              />
            )}
          </Box>
        </Box>

        {/* Wordmark */}
        <Typography
          sx={{
            fontSize: { xs: 25, sm: 29 },
            fontWeight: 800,
            letterSpacing: "-0.8px",
            backgroundImage: colors.headingGradient,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            color: "transparent",
            WebkitTextFillColor: "transparent",
            "@supports not (background-clip: text)": { color: colors.heading, WebkitTextFillColor: colors.heading },
          }}
        >
          MHM.dev
        </Typography>

        <Typography
          sx={{
            mt: 0.75,
            color: colors.muted,
            fontSize: 11.5,
            fontWeight: 600,
            letterSpacing: "0.26em",
            textTransform: "uppercase",
          }}
        >
          Full-stack developer
        </Typography>

        {/* Progress */}
        <Box sx={{ mt: 4.5, width: { xs: 210, sm: 250 } }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.1 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.9, color: colors.muted, fontSize: 12.5 }}>
              <Box
                aria-hidden
                sx={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  bgcolor: colors.accent,
                  animation: `${bounce} 1.2s ease-in-out infinite`,
                  ...still,
                }}
              />
              Loading portfolio
            </Box>
            <Box component="span" sx={{ color: colors.subtle, fontSize: 11.5 }}>
              Please wait
            </Box>
          </Box>

          <Box
            aria-hidden
            sx={{
              position: "relative",
              height: 4,
              overflow: "hidden",
              borderRadius: "999px",
              bgcolor: colors.hover,
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                height: "100%",
                width: "38%",
                borderRadius: "999px",
                background: `linear-gradient(90deg, ${colors.accentSolid}, ${colors.accent}, ${colors.accentAlt})`,
                animation: `${slide} 1.4s ease-in-out infinite`,
                ...still,
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Decorative footer line */}
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          bottom: { xs: 18, sm: 26 },
          left: 0,
          right: 0,
          textAlign: "center",
          color: colors.subtle,
          fontSize: 10.5,
          fontWeight: 600,
          letterSpacing: "0.24em",
          textTransform: "uppercase",
        }}
      >
        Design · Code · Deliver
      </Box>

      {/* Text for screen readers only */}
      <Box
        component="span"
        sx={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clip: "rect(0 0 0 0)",
          whiteSpace: "nowrap",
        }}
      >
        {leaving ? "Portfolio loaded" : "Loading portfolio"}
      </Box>
    </Box>
  );
}
