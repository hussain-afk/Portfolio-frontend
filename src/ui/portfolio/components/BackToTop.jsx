import { useEffect, useState } from "react";
import { Fab, Tooltip, Zoom } from "@mui/material";
import { KeyboardArrowUpRounded } from "@mui/icons-material";
import { getColors } from "../../getColors";

export default function BackToTop({ isDark = true }) {
  const colors = getColors(isDark);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 650);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = () => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <Zoom in={visible} unmountOnExit>
      <Tooltip title="Back to top" placement="left">
        <Fab
          size="medium"
          aria-label="Back to top"
          onClick={handleClick}
          sx={{
            position: "fixed",
            right: { xs: 16, sm: 24 },
            bottom: { xs: 16, sm: 24 },
            zIndex: 1150,
            color: colors.highlight,
            background: colors.accentSolid,
            boxShadow: isDark
              ? "0 12px 28px rgba(0,0,0,0.45)"
              : "0 12px 28px rgba(11,154,75,0.28)",
            "&:hover": { background: colors.accentSolidHover },
            "&:focus-visible": { outline: `2px solid ${colors.accent}`, outlineOffset: 3 },
          }}
        >
          <KeyboardArrowUpRounded />
        </Fab>
      </Tooltip>
    </Zoom>
  );
}
