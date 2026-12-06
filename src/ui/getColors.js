export const palette = {
  ink: "#000000",
  forest: "#0E1512",
  moss: "#121B17",
  mint: "#2BFF88",
  emerald: "#12C964",
  pine: "#0B9A4B",
  pale: "#9DFFC8",
  paper: "#F1F6F3",
  slate: "#93A39A",
};

export const getColors = (isDark) => ({
  /* ---------- surfaces ---------- */
  bg: isDark ? palette.ink : "#F5F8F6",
  bgAlt: isDark ? "#08110D" : "#EDF3EF",
  surface: isDark ? "rgba(9, 15, 12, 0.72)" : "rgba(255, 255, 255, 0.82)",
  card: isDark ? palette.forest : "#FFFFFF",
  cardAlt: isDark ? palette.moss : "#F2F7F3",
  cardGradient: isDark
    ? "linear-gradient(160deg, #121614 0%, #0e1311 100%)"
    : "linear-gradient(160deg, #FFFFFF 0%, #F6FAF7 100%)",

  /* ---------- type ---------- */
  text: isDark ? palette.paper : "#0B1510",
  heading: isDark ? "#F6FBF8" : "#0B1510",
  headingGradient: isDark
    ? "linear-gradient(100deg, #F6FBF8 0%, #D5E0D9 48%, #9DFFC8 100%)"
    : "linear-gradient(100deg, #0B1510 0%, #0B5D2F 55%, #0B9A4B 100%)",
  muted: isDark ? palette.slate : "#56665D",
  subtle: isDark ? "#6F8078" : "#74857A",

  /* ---------- lines & states ---------- */
  border: isDark ? "rgba(255, 255, 255, 0.09)" : "rgba(8, 20, 14, 0.10)",
  borderStrong: isDark ? "rgba(43, 255, 136, 0.40)" : "rgba(11, 154, 75, 0.38)",
  hover: isDark ? "rgba(255, 255, 255, 0.04)" : "rgba(8, 20, 14, 0.04)",

  /* ---------- accents ---------- */
  accent: isDark ? palette.mint : palette.pine, // links, icons, active states
  accentAlt: isDark ? palette.pale : "#0F7A3E",
  accentSolid: isDark ? palette.mint : "#0E8F47", // filled buttons (dark text on top)
  accentSolidHover: isDark ? palette.emerald : "#0A7A3C",
  accentSoft: isDark ? "rgba(43, 255, 136, 0.10)" : "rgba(11, 154, 75, 0.12)",
  highlight: isDark ? "#03170B" : "#FFFFFF", // text on solid accent
  success: isDark ? palette.mint : palette.pine,
  progress: "#FB7185", // "in progress" status — warm coral, distinct from green

  /* ---------- depth ---------- */
  shadow: isDark ? "0 24px 60px rgba(0, 0, 0, 0.55)" : "0 22px 50px rgba(8, 20, 14, 0.10)",
  shadowSoft: isDark ? "0 14px 34px rgba(0, 0, 0, 0.38)" : "0 12px 30px rgba(8, 20, 14, 0.07)",
  glow: isDark
    ? "0 0 0 1px rgba(43, 255, 136, 0.22), 0 18px 50px rgba(0, 0, 0, 0.50)"
    : "0 0 0 1px rgba(11, 154, 75, 0.16), 0 18px 45px rgba(8, 20, 14, 0.10)",
  pageBg: isDark
    ? `radial-gradient(760px 460px at 84% -10%, rgba(43, 255, 136, 0.085), transparent 70%),
       linear-gradient(rgba(255, 255, 255, 0.11) 1px, transparent 1px),
       linear-gradient(90deg, rgba(255, 255, 255, 0.12) 1px, transparent 1px),
       ${palette.ink}`
    : `radial-gradient(760px 460px at 84% -10%, rgba(43, 255, 135, 0.27), transparent 70%),
       linear-gradient(rgba(8, 20, 14, 0.12) 1px, transparent 1px),
       linear-gradient(90deg, rgba(8, 20, 14, 0.17) 1px, transparent 1px),
       #F5F8F6`,
  pageBgSize: "auto, 64px 64px, 64px 64px, auto",

  /* ---------- code card syntax colors ---------- */
  code: {
    keyword: isDark ? "#9DFFC8" : "#0B7A3C",
    key: isDark ? palette.mint : "#0E8F47",
    string: isDark ? "#B9CDBF" : "#3A5748",
    bool: isDark ? palette.paper : "#0B3D22",
    punc: isDark ? "#7F8F86" : "#6E7F75",
    plain: isDark ? palette.paper : "#0B1510",
  },
});
