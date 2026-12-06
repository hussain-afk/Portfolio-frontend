import { useContext, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Skeleton,
} from "@mui/material";
import {
  WorkspacePremiumOutlined,
  OpenInNewRounded,
  ExpandMoreRounded,
  ExpandLessRounded,
  VisibilityOutlined,
  CloseRounded,
} from "@mui/icons-material";
import { getColors } from "../../getColors";
import { Context } from "../../../context/Context.jsx";

const certificationsData = {
  title: "Certifications",
  subtitle: "Courses and credentials I've completed to keep my skills sharp.",
  initialVisible: 6,
  maxSkillChips: 3,
  showAllLabel: "Show all certifications",
  showLessLabel: "Show fewer",
  viewLabel: "View certificate",
  verifyLabel: "Verify",
};

function normalizeCertificate(cert) {
  const skills = cert.skills ?? cert.technologies ?? [];
  return {
    ...cert,
    title: cert.title || cert.name || "Untitled Certificate",
    issuer: cert.issuer || cert.provider || cert.organization || "Certificate",
    date: cert.date || cert.issueDate || cert.createdAt || "",
    expires: cert.expires || cert.expiryDate || "",
    credentialId: cert.credentialId || cert.certificateId || "",
    credentialUrl: cert.credentialUrl || cert.certificateUrl || cert.verifyUrl || "",
    image: cert.image || cert.imageUrl || cert.certificateImage || cert.thumbnail || "",
    logo: cert.logo || cert.issuerLogo || "",
    skills: Array.isArray(skills)
      ? skills
      : typeof skills === "string"
        ? skills.split(",").map((skill) => skill.trim()).filter(Boolean)
        : [],
  };
}

function CertCard({ cert, data, colors, isDark, onPreview }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = Boolean(cert.image) && !imageFailed;
  const shownSkills = (cert.skills || []).slice(0, data.maxSkillChips);
  const hiddenCount = (cert.skills || []).length - shownSkills.length;

  const actionSx = {
    px: 1.5,
    py: 0.7,
    minWidth: 0,
    borderRadius: "9px",
    fontSize: 12.5,
    fontWeight: 600,
    textTransform: "none",
  };

  const chipSx = {
    height: 22,
    color: colors.muted,
    background: colors.hover,
    border: `1px solid ${colors.border}`,
    fontSize: 11.5,
    fontWeight: 500,
    borderRadius: "6px",
  };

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
        transition: "transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease",
        "&:hover": {
          transform: "translateY(-3px)",
          borderColor: colors.borderStrong,
          boxShadow: colors.glow,
        },
        "&:focus-within": { borderColor: colors.borderStrong },
        "&:hover .cert-image": { transform: "scale(1.025)" },
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
          "&:hover": { transform: "none" },
          "&:hover .cert-image": { transform: "none" },
        },
      }}
    >
      {/* Certificate preview — shown in full, like a document */}
      <Box
        sx={{
          position: "relative",
          flexShrink: 0,
          aspectRatio: "16 / 10",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 1.5, sm: 2 },
          overflow: "hidden",
          background: isDark
            ? "radial-gradient(circle at 82% 0%, rgba(43,255,136,0.08), transparent 58%), #0A110E"
            : "#F1F5F2",
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        {hasImage ? (
          <Box
            className="cert-image"
            component="img"
            src={cert.image}
            alt={`${cert.title} certificate from ${cert.issuer}`}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            sx={{
              display: "block",
              width: "100%",
              height: "100%",
              objectFit: "contain",
              borderRadius: "6px",
              boxShadow: isDark ? "0 10px 28px rgba(0,0,0,0.35)" : "0 10px 24px rgba(8,20,14,0.10)",
              transition: "transform 350ms ease",
            }}
          />
        ) : (
          <WorkspacePremiumOutlined aria-hidden sx={{ fontSize: 56, color: colors.accent, opacity: 0.75 }} />
        )}
      </Box>

      {/* Details */}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", p: { xs: 2, sm: 2.5 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          {cert.logo && (
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                width: 34,
                height: 34,
                flexShrink: 0,
                p: 0.4,
                borderRadius: "9px",
                background: "#fff",
                border: `1px solid ${colors.border}`,
              }}
            >
              <Box
                component="img"
                src={cert.logo}
                alt=""
                loading="lazy"
                sx={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </Box>
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ color: colors.text, fontSize: 13.5, fontWeight: 700, lineHeight: 1.3 }}>
              {cert.issuer}
            </Typography>
            <Typography noWrap sx={{ color: colors.muted, fontSize: 12 }}>
              {cert.date}
              {cert.expires ? ` · Expires ${cert.expires}` : ""}
            </Typography>
          </Box>
        </Box>

        <Typography
          component="h3"
          title={cert.title}
          sx={{
            mt: 1.5,
            color: colors.heading,
            fontSize: { xs: 17, sm: 18 },
            fontWeight: 700,
            lineHeight: 1.32,
            letterSpacing: "-0.2px",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {cert.title}
        </Typography>

        {cert.credentialId && (
          <Typography
            noWrap
            sx={{
              mt: 0.75,
              color: colors.subtle,
              fontSize: 11,
              letterSpacing: "0.02em",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
            }}
          >
            ID: {cert.credentialId}
          </Typography>
        )}

        {shownSkills.length > 0 && (
          <Box sx={{ mt: 1.25, display: "flex", flexWrap: "wrap", gap: 0.6 }}>
            {shownSkills.map((skill, index) => (
              <Chip key={`${skill}-${index}`} label={skill} size="small" sx={chipSx} />
            ))}
            {hiddenCount > 0 && <Chip label={`+${hiddenCount}`} size="small" sx={chipSx} />}
          </Box>
        )}

        {(hasImage || cert.credentialUrl) && (
          <Box sx={{ mt: "auto", pt: 2, display: "flex", flexWrap: "wrap", gap: 1 }}>
            {hasImage && (
              <Button
                onClick={() => onPreview(cert)}
                startIcon={<VisibilityOutlined sx={{ fontSize: 16 }} />}
                aria-label={`${data.viewLabel}: ${cert.title}`}
                sx={{
                  ...actionSx,
                  color: colors.highlight,
                  background: colors.accentSolid,
                  "&:hover": { background: colors.accentSolidHover },
                }}
              >
                {data.viewLabel}
              </Button>
            )}
            {cert.credentialUrl && (
              <Button
                component="a"
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                endIcon={<OpenInNewRounded sx={{ fontSize: 14 }} />}
                aria-label={`${data.verifyLabel} credential for ${cert.title}`}
                sx={{
                  ...actionSx,
                  color: colors.text,
                  background: colors.hover,
                  border: `1px solid ${colors.border}`,
                  "&:hover": { borderColor: colors.borderStrong, background: colors.hover },
                }}
              >
                {data.verifyLabel}
              </Button>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}

function CertSkeletons({ colors, isDark }) {
  const sk = {
    bgcolor: colors.hover,
    borderRadius: "8px",
    "&::after": {
      background: `linear-gradient(90deg, transparent, ${colors.accentSoft}, transparent)`,
    },
  };

  return (
    <Box
      role="status"
      aria-label="Loading certifications"
      sx={{
        mt: { xs: 5, md: 6 },
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" },
        gap: 3,
      }}
    >
      {[0, 1, 2].map((index) => (
        <Box
          key={index}
          aria-hidden
          sx={{
            display: { xs: index === 0 ? "block" : "none", md: index < 2 ? "block" : "none", lg: "block" },
            overflow: "hidden",
            borderRadius: "18px",
            background: colors.cardGradient,
            border: `1px solid ${colors.border}`,
            boxShadow: colors.shadowSoft,
          }}
        >
          <Box sx={{ position: "relative", aspectRatio: "16 / 10", background: isDark ? "#0A110E" : "#F1F5F2" }}>
            <Skeleton variant="rectangular" animation="wave" sx={{ width: "100%", height: "100%", ...sk, borderRadius: 0 }} />
          </Box>
          <Box sx={{ p: 2.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
              <Skeleton variant="rounded" width={34} height={34} sx={sk} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="55%" height={16} sx={sk} />
                <Skeleton width="40%" height={12} sx={sk} />
              </Box>
            </Box>
            <Skeleton width="85%" height={22} sx={{ mt: 1.75, ...sk }} />
            <Skeleton width="60%" height={22} sx={sk} />
            <Box sx={{ mt: 1.5, display: "flex", gap: 1 }}>
              <Skeleton variant="rounded" width={52} height={22} sx={sk} />
              <Skeleton variant="rounded" width={52} height={22} sx={sk} />
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export default function Certifications({ isDark = true, data = certificationsData }) {
  const colors = getColors(isDark);
  const { certificates, loading = false, errors = {}, refreshData } = useContext(Context) || {};
  const error = errors.certificates;
  const [showAll, setShowAll] = useState(false);
  const [preview, setPreview] = useState(null);

  const contextCertificates = Array.isArray(certificates) ? certificates : [];
  const sectionData = {
    ...certificationsData,
    ...data,
    certifications: contextCertificates.map(normalizeCertificate),
  };

  const canCollapse = sectionData.certifications.length > sectionData.initialVisible;
  const visible = showAll || !canCollapse
    ? sectionData.certifications
    : sectionData.certifications.slice(0, sectionData.initialVisible);

  const focusRing = {
    "&:focus-visible": { outline: `2px solid ${colors.accent}`, outlineOffset: 2 },
  };

  return (
    <Box component="section" id="certifications" sx={{ scrollMarginTop: 90, py: { xs: 8, md: 12 } }}>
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

        {loading && contextCertificates.length === 0 ? (
          <CertSkeletons colors={colors} isDark={isDark} />
        ) : error && contextCertificates.length === 0 ? (
          <Box sx={{ mt: 5, py: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, textAlign: "center" }}>
            <Typography sx={{ color: colors.muted }}>{error}</Typography>
            <Button onClick={refreshData} variant="outlined" sx={{ color: colors.text, borderColor: colors.border, textTransform: "none" }}>
              Try again
            </Button>
          </Box>
        ) : (
          <>
            <Box
              sx={{
                mt: { xs: 5, md: 6 },
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" },
                gap: 3,
              }}
            >
              {visible.map((cert, index) => (
                <CertCard
                  key={cert._id || cert.id || `${cert.issuer}-${cert.title}-${index}`}
                  cert={cert}
                  data={sectionData}
                  colors={colors}
                  isDark={isDark}
                  onPreview={setPreview}
                />
              ))}
            </Box>

            {canCollapse && (
              <Box sx={{ mt: 4, display: "flex", justifyContent: "center" }}>
                <Button
                  onClick={() => setShowAll((prev) => !prev)}
                  aria-expanded={showAll}
                  endIcon={showAll ? <ExpandLessRounded /> : <ExpandMoreRounded />}
                  sx={{
                    px: 2.5,
                    py: 1,
                    borderRadius: "12px",
                    fontSize: 14,
                    fontWeight: 600,
                    textTransform: "none",
                    color: colors.text,
                    border: `1px solid ${colors.border}`,
                    "&:hover": { background: colors.hover },
                    ...focusRing,
                  }}
                >
                  {showAll ? sectionData.showLessLabel : sectionData.showAllLabel}
                </Button>
              </Box>
            )}
          </>
        )}
      </Container>

      <Dialog
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        maxWidth="lg"
        fullWidth
        aria-labelledby="cert-preview-title"
        sx={{
          "& .MuiDialog-paper": {
            m: { xs: 1.5, sm: 3 },
            borderRadius: "16px",
            color: colors.text,
            background: colors.card,
            backgroundImage: "none",
            border: `1px solid ${colors.border}`,
          },
        }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, fontSize: 17, fontWeight: 700 }}>
          <Box component="span" sx={{ minWidth: 0 }}>{preview?.title}</Box>
          <IconButton onClick={() => setPreview(null)} aria-label="Close" sx={{ color: colors.muted, flexShrink: 0, "&:hover": { background: colors.hover } }}>
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 0 }}>
          {preview?.image && (
            <Box
              component="img"
              src={preview.image}
              alt={`${preview.title} certificate from ${preview.issuer}`}
              sx={{ display: "block", mx: "auto", maxWidth: "100%", maxHeight: "75vh", objectFit: "contain", borderRadius: "10px" }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
