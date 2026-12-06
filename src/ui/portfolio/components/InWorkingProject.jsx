import { useMemo, useState, useContext } from "react";
import { Box, Container, Typography, Button, Chip, Skeleton } from "@mui/material";
import { GitHub, OpenInNewRounded, ConstructionOutlined } from "@mui/icons-material";
import { getColors } from "../../getColors";
import { Context } from "../../../context/Context.jsx";
import Carousel from "./Carousel";

// Section settings
const inWorkingData = {
  title: "Currently building",
  subtitle: "Projects I'm working on right now.",
  badgeLabel: "In progress",
  maxTechChips: 4,
  liveLabel: "Live preview",
  sourceLabel: "Source code",
};

// Make backend data safe, so a card never breaks
function normalizeProject(project = {}) {
  const rawTech = project.tech ?? project.technologies ?? project.skills ?? [];

  return {
    ...project,
    title: project.title || project.name || "Untitled Project",
    description: project.description || "",
    image: project.image || project.imageUrl || project.thumbnail || project.coverImage || "",
    tech: Array.isArray(rawTech)
      ? rawTech
      : typeof rawTech === "string"
      ? rawTech.split(",").map((item) => item.trim()).filter(Boolean)
      : [],
    liveUrl: project.liveUrl || project.demoUrl || project.live || "",
    githubUrl: project.githubUrl || project.github || project.repositoryUrl || "",
  };
}

/* ------------------------------------------------------------------ */
/* Card styles (same look as the Projects cards)                        */
/* ------------------------------------------------------------------ */

// Chhoti glass pill — image ke upar, dono themes mein readable
const pillSx = (isDark, colors) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 0.75,
  px: 1.1,
  py: 0.35,
  borderRadius: "7px",
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: "0.01em",
  color: isDark ? "#F1F6F3" : "#0B1510",
  background: isDark ? "rgba(6,9,8,0.68)" : "rgba(255,255,255,0.88)",
  border: `1px solid ${isDark ? "rgba(255,255,255,0.14)" : "rgba(8,20,14,0.10)"}`,
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
});

const chipSx = (colors) => ({
  height: 23,
  color: colors.muted,
  background: colors.hover,
  border: `1px solid ${colors.border}`,
  fontSize: 11.5,
  fontWeight: 500,
  borderRadius: "6px",
});

// Card buttons: primary = solid accent, secondary = ghost
const buttonSx = (primary, colors) => ({
  px: 1.75,
  py: 0.7,
  minWidth: 0,
  borderRadius: "10px",
  fontSize: 13,
  fontWeight: 600,
  textTransform: "none",
  color: primary ? colors.highlight : colors.text,
  background: primary ? colors.accentSolid : "transparent",
  border: `1px solid ${primary ? colors.accentSolid : colors.border}`,
  "&:hover": { background: primary ? colors.accentSolidHover : colors.hover },
  "&:focus-visible": { outline: `2px solid ${colors.accent}`, outlineOffset: 2 },
});

// One card: image on top, clean details below (same family as the Projects cards)
function InWorkingCard({ project, data, colors, isDark }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = Boolean(project.image) && !imageFailed;

  const tech = project.tech || [];
  const shownTech = tech.slice(0, data.maxTechChips);
  const hiddenCount = tech.length - shownTech.length;

  return (
    <Box
      component="article"
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
        borderRadius: "18px",
        background: colors.cardGradient,
        border: `1px solid ${colors.border}`,
        boxShadow: colors.shadowSoft,
        transition: "transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease",
        "&:hover": {
          transform: "translateY(-3px)",
          borderColor: colors.borderStrong,
          boxShadow: colors.glow,
        },
        "&:focus-within": { borderColor: colors.borderStrong },
        "&:hover .working-image": { transform: "scale(1.03)" },
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
          "&:hover": { transform: "none" },
          "&:hover .working-image": { transform: "none" },
        },
      }}
    >
      {/* Preview area */}
      <Box
        sx={{
          position: "relative",
          aspectRatio: "16 / 10",
          flexShrink: 0,
          overflow: "hidden",
          background: isDark ? "#0A110E" : "#EDF2EF",
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        {hasImage ? (
          <Box
            className="working-image"
            component="img"
            src={project.image}
            alt={`${project.title} — project in progress preview`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              transition: "transform 450ms ease",
            }}
          />
        ) : (
          <Box
            aria-hidden
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: colors.accent,
              opacity: 0.35,
            }}
          >
            <ConstructionOutlined sx={{ fontSize: 52 }} />
          </Box>
        )}

        {/* Halka bottom scrim */}
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: isDark
              ? "linear-gradient(to top, rgba(6,9,8,0.34) 0%, rgba(6,9,8,0) 38%)"
              : "linear-gradient(to top, rgba(8,20,14,0.10) 0%, rgba(8,20,14,0) 38%)",
          }}
        />

        {/* "In progress" badge with a soft pulsing coral dot */}
        <Box component="span" sx={{ ...pillSx(isDark, colors), position: "absolute", top: 12, left: 12 }}>
          <Box
            aria-hidden
            sx={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              bgcolor: colors.progress,
              boxShadow: "0 0 0 0 rgba(251,113,133,0.6)",
              animation: "working-pulse 1.8s ease-out infinite",
              "@keyframes working-pulse": {
                "0%": { boxShadow: "0 0 0 0 rgba(251,113,133,0.55)" },
                "100%": { boxShadow: "0 0 0 8px rgba(251,113,133,0)" },
              },
              "@media (prefers-reduced-motion: reduce)": { animation: "none" },
            }}
          />
          {data.badgeLabel}
        </Box>
      </Box>

      {/* Details */}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", p: { xs: 2, sm: 2.5 } }}>
        <Typography
          component="h3"
          sx={{
            color: colors.heading,
            fontSize: { xs: 18, sm: 19 },
            fontWeight: 700,
            lineHeight: 1.3,
            letterSpacing: "-0.2px",
          }}
        >
          {project.title}
        </Typography>

        {project.description && (
          <Typography
            title={project.description}
            sx={{
              mt: 0.75,
              color: colors.muted,
              fontSize: 13.5,
              lineHeight: 1.62,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {project.description}
          </Typography>
        )}

        {shownTech.length > 0 && (
          <Box sx={{ mt: 1.5, display: "flex", flexWrap: "wrap", gap: 0.6 }}>
            {shownTech.map((technology, index) => (
              <Chip key={`${technology}-${index}`} label={technology} size="small" sx={chipSx(colors)} />
            ))}
            {hiddenCount > 0 && <Chip label={`+${hiddenCount}`} size="small" sx={chipSx(colors)} />}
          </Box>
        )}

        {(project.liveUrl || project.githubUrl) && (
          <Box sx={{ mt: "auto", pt: 2, display: "flex", flexWrap: "wrap", gap: 1 }}>
            {project.liveUrl && (
              <Button
                component="a"
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                endIcon={<OpenInNewRounded sx={{ fontSize: 14 }} />}
                aria-label={`${project.title}: ${data.liveLabel}`}
                sx={buttonSx(true, colors)}
              >
                {data.liveLabel}
              </Button>
            )}

            {project.githubUrl && (
              <Button
                component="a"
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<GitHub sx={{ fontSize: 16 }} />}
                aria-label={`${project.title}: ${data.sourceLabel}`}
                sx={buttonSx(!project.liveUrl, colors)}
              >
                {data.sourceLabel}
              </Button>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}

// "Currently building" section, filled from the context (key: inWorkingProjects)
export default function InWorkingProject({ isDark = true, data = inWorkingData }) {
  const colors = getColors(isDark);
  const sectionData = { ...inWorkingData, ...data };

  const { inWorkingProjects, loading = false, errors = {}, refreshData } = useContext(Context) || {};

  // Supports [ ... ] or { inWorkingProjects: [ ... ] }
  const projects = useMemo(() => {
    const list = Array.isArray(inWorkingProjects)
      ? inWorkingProjects
      : Array.isArray(inWorkingProjects?.inWorkingProjects)
      ? inWorkingProjects.inWorkingProjects
      : [];

    return list.map(normalizeProject);
  }, [inWorkingProjects]);

  if (loading && projects.length === 0) {
    const sk = {
      bgcolor: colors.hover,
      borderRadius: "8px",
      "&::after": {
        background: `linear-gradient(90deg, transparent, ${colors.accentSoft}, transparent)`,
      },
    };

    return (
      <Box component="section" aria-label="Currently building" sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg" sx={{ px: { xs: 2.5, sm: 3 } }}>
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: 30, md: 40 },
              fontWeight: 800,
              letterSpacing: "-1px",
              lineHeight: 1.15,
              backgroundImage: colors.headingGradient,
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              color: "transparent",
              WebkitTextFillColor: "transparent",
              "@supports not (background-clip: text)": { color: colors.heading, WebkitTextFillColor: colors.heading },
            }}
          >
            {sectionData.title}
          </Typography>
          <Typography sx={{ mt: 1.5, color: colors.muted, fontSize: { xs: 16, md: 17 } }}>
            {sectionData.subtitle}
          </Typography>

          <Box
            role="status"
            aria-label="Loading current projects"
            sx={{
              mt: { xs: 4, md: 5 },
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
              gap: 2.5,
            }}
          >
            {[0, 1].map((index) => (
              <Box
                key={index}
                aria-hidden
                sx={{
                  display: { xs: index === 0 ? "block" : "none", md: "block" },
                  overflow: "hidden",
                  borderRadius: "18px",
                  background: colors.cardGradient,
                  border: `1px solid ${colors.border}`,
                  boxShadow: colors.shadowSoft,
                }}
              >
                <Box sx={{ position: "relative", aspectRatio: "16 / 10", background: isDark ? "#0A110E" : "#EDF2EF" }}>
                  <Skeleton variant="rectangular" animation="wave" sx={{ width: "100%", height: "100%", ...sk, borderRadius: 0 }} />
                  <Skeleton variant="rounded" animation="wave" width={92} height={24} sx={{ position: "absolute", top: 12, left: 12, ...sk }} />
                </Box>
                <Box sx={{ p: 2.5 }}>
                  <Skeleton width="70%" height={26} sx={sk} />
                  <Skeleton width="100%" height={16} sx={{ mt: 1, ...sk }} />
                  <Skeleton width="82%" height={16} sx={sk} />
                  <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
                    <Skeleton variant="rounded" width={58} height={22} sx={sk} />
                    <Skeleton variant="rounded" width={58} height={22} sx={sk} />
                    <Skeleton variant="rounded" width={58} height={22} sx={sk} />
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>
    );
  }

  if (errors.inWorkingProjects && projects.length === 0) {
    return (
      <Box component="section" aria-label="Currently building" sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg" sx={{ px: { xs: 2.5, sm: 3 }, display: "grid", justifyItems: "center", gap: 1.5 }}>
          <Typography role="alert" sx={{ color: colors.muted }}>{errors.inWorkingProjects}</Typography>
          <Button onClick={refreshData} variant="outlined" sx={{ color: colors.text, borderColor: colors.border, textTransform: "none" }}>
            Try again
          </Button>
        </Container>
      </Box>
    );
  }

  // Nothing in progress: hide the whole section
  if (projects.length === 0) return null;

  return (
    <Box
      component="section"
      id="in-progress"
      sx={{
        scrollMarginTop: 90,
        pt: { xs: 8, md: 12 },
      }}
    >
      <Container maxWidth="lg" sx={{ px: { xs: 2.5, sm: 3 } }}>
        {/* Heading */}
        <Typography
          component="h2"
          sx={{
            fontSize: { xs: 30, md: 40 },
            fontWeight: 800,
            letterSpacing: "-1px",
            lineHeight: 1.15,
            backgroundImage: colors.headingGradient,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            color: "transparent",
            WebkitTextFillColor: "transparent",
            "@supports not (background-clip: text)": { color: colors.heading, WebkitTextFillColor: colors.heading },
          }}
        >
          {sectionData.title}
        </Typography>

        <Typography sx={{ mt: 1.5, color: colors.muted, fontSize: { xs: 16, md: 17 } }}>
          {sectionData.subtitle}
        </Typography>

        {/* Cards in a carousel */}
        <Box sx={{ mt: { xs: 4, md: 5 } }}>
          <Carousel colors={colors} label="Projects in progress">
            {projects.map((project, index) => (
              <InWorkingCard
                key={project._id || project.id || `${project.title}-${index}`}
                project={project}
                data={sectionData}
                colors={colors}
                isDark={isDark}
              />
            ))}
          </Carousel>
        </Box>
      </Container>
    </Box>
  );
}