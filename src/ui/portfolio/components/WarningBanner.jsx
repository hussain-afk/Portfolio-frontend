import { useContext, useMemo, useState } from "react";
import { Box, Container, IconButton, Typography } from "@mui/material";
import { CloseRounded, WarningAmberRounded } from "@mui/icons-material";
import { getColors } from "../../getColors";
import { Context } from "../../../context/Context.jsx";

/* ------------------------------------------------------------------ */
/* Important notices published from the admin dashboard.               */
/* Shown right under the navbar, on every visit (dismiss hides them    */
/* for the current browser session only; a new notice shows up again). */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "dismissedWarnings";

const warningKey = (warning) => String(warning?._id || warning?.message || "");

const readDismissed = () => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

export default function WarningBanner({ isDark = true }) {
  const colors = getColors(isDark);
  const { warnings } = useContext(Context) || {};
  const [dismissed, setDismissed] = useState(readDismissed);

  const active = useMemo(() => {
    const list = Array.isArray(warnings) ? warnings : [];
    return list
      .filter((item) => item && item.isWarning !== false && String(item.message || "").trim())
      .filter((item) => !dismissed.includes(warningKey(item)));
  }, [warnings, dismissed]);

  if (active.length === 0) return null;

  const dismiss = () => {
    const next = [...new Set([...dismissed, ...active.map(warningKey)])];
    setDismissed(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage not available — notice will simply show again on reload */
    }
  };

  const amber = isDark ? "#FBBF24" : "#B45309";

  return (
    <Box component="aside" aria-label="Important notice" sx={{ pt: { xs: 1, md: 1.5 } }}>
      <Container maxWidth="lg" sx={{ px: { xs: 1.5, sm: 2, md: 3 } }}>
        <Box
          role="alert"
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "flex-start",
            gap: { xs: 1.25, sm: 1.5 },
            p: { xs: 1.5, sm: 1.75 },
            pr: { xs: 5.5, sm: 6.5 },
            borderRadius: "14px",
            background: isDark
              ? "linear-gradient(135deg, rgba(245,158,11,0.16) 0%, rgba(245,158,11,0.05) 100%)"
              : "linear-gradient(135deg, #FFF7E6 0%, #FFFBEB 100%)",
            border: `1px solid ${isDark ? "rgba(251,191,36,0.38)" : "rgba(180,83,9,0.26)"}`,
            boxShadow: isDark
              ? "0 12px 30px rgba(0,0,0,0.32)"
              : "0 10px 26px rgba(180,83,9,0.08)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
          }}
        >
          <Box
            aria-hidden
            sx={{
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
              width: 34,
              height: 34,
              mt: "1px",
              borderRadius: "10px",
              color: amber,
              background: isDark ? "rgba(245,158,11,0.16)" : "rgba(180,83,9,0.10)",
              border: `1px solid ${isDark ? "rgba(251,191,36,0.28)" : "rgba(180,83,9,0.18)"}`,
            }}
          >
            <WarningAmberRounded sx={{ fontSize: 19 }} />
          </Box>

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              component="p"
              sx={{
                color: amber,
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.8px",
                textTransform: "uppercase",
                lineHeight: 1.3,
              }}
            >
              {active.length > 1 ? "Important notices" : "Important notice"}
            </Typography>

            <Box component="ul" sx={{ m: 0, mt: 0.35, p: 0, listStyle: "none", display: "grid", gap: 0.5 }}>
              {active.map((item) => (
                <Box
                  component="li"
                  key={warningKey(item)}
                  sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1,
                    color: isDark ? "#FEF3C7" : "#7C2D12",
                    fontSize: { xs: 13.5, sm: 14 },
                    fontWeight: 500,
                    lineHeight: 1.55,
                    overflowWrap: "anywhere",
                  }}
                >
                  {active.length > 1 && (
                    <Box
                      aria-hidden
                      component="span"
                      sx={{
                        flexShrink: 0,
                        width: 5,
                        height: 5,
                        mt: "0.55em",
                        borderRadius: "50%",
                        background: colors.progress,
                      }}
                    />
                  )}
                  <span>{item.message}</span>
                </Box>
              ))}
            </Box>
          </Box>

          <IconButton
            onClick={dismiss}
            aria-label="Dismiss notice"
            size="small"
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
              color: isDark ? "rgba(254,243,199,0.72)" : "rgba(124,45,18,0.7)",
              borderRadius: "8px",
              "&:hover": {
                color: isDark ? "#FEF3C7" : "#7C2D12",
                background: isDark ? "rgba(251,191,36,0.16)" : "rgba(180,83,9,0.10)",
              },
              "&:focus-visible": { outline: `2px solid ${amber}`, outlineOffset: 2 },
            }}
          >
            <CloseRounded sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
      </Container>
    </Box>
  );
}
