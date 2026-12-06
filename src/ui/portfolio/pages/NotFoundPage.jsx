import { Box, Container, Button, Typography } from "@mui/material";
import { ArrowBackRounded, HomeRounded } from "@mui/icons-material";
import { Link } from "react-router-dom";
import { getColors } from "../../getColors";
import useNoIndex from "../../../hooks/useNoIndex.js";

export default function NotFoundPage({ isDark = true }) {
  const colors = getColors(isDark);
  useNoIndex();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        bgcolor: colors.bg,
        color: colors.text,
        px: 2.5,
      }}
    >
      <Container maxWidth="sm" sx={{ textAlign: "center", py: 8 }}>
        <Typography
          aria-hidden
          sx={{
            fontSize: { xs: 96, sm: 128 },
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: "-8px",
            background: `linear-gradient(120deg, ${colors.accent}, #D5E0D9)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          404
        </Typography>
        <Typography component="h1" sx={{ mt: 3, fontSize: { xs: 28, sm: 34 }, fontWeight: 800, letterSpacing: "-0.8px" }}>
          This page took a wrong turn
        </Typography>
        <Typography sx={{ mt: 1.5, color: colors.muted, fontSize: 16, lineHeight: 1.7 }}>
          The link may be broken or the page has moved. Let&apos;s get you back to the portfolio.
        </Typography>
        <Box sx={{ mt: 4, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 1.5 }}>
          <Button
            component={Link}
            to="/"
            startIcon={<HomeRounded />}
            sx={{
              px: 2.5,
              py: 1.2,
              borderRadius: "12px",
              color: colors.highlight,
              fontWeight: 600,
              textTransform: "none",
              background: colors.accentSolid,
              "&:hover": { background: colors.accentSolidHover },
            }}
          >
            Back to home
          </Button>
          <Button
            onClick={() => window.history.back()}
            startIcon={<ArrowBackRounded />}
            sx={{
              px: 2.5,
              py: 1.2,
              borderRadius: "12px",
              color: colors.text,
              fontWeight: 600,
              textTransform: "none",
              border: `1px solid ${colors.border}`,
              "&:hover": { background: colors.hover },
            }}
          >
            Go back
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
