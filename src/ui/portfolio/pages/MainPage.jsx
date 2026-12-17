import { useContext, useEffect, useState } from "react";
import { Box, GlobalStyles } from "@mui/material";
import Header from "../components/Header";
import Hero from "../components/Hero";
import Stats from "../components/Stats";
import About from "../components/About";
import InWorkingProject from "../components/InWorkingProject";
import Projects from "../components/Projects";
import Skills from "../components/Skills";
import Contact from "../components/Contact";
import { getColors } from "../../getColors.js";
import Certifications from "../components/Certifications";
import Footer from "../components/Footer";
import Loader from "../../Loader.jsx";
import { Context } from "../../../context/Context.jsx";
import PortfolioSections from "../components/PortfolioSections";
import Reveal from "../components/Reveal";
import ScrollProgress from "../components/ScrollProgress";
import BackToTop from "../components/BackToTop";
import WarningBanner from "../components/WarningBanner";
import useSeo from "../../../hooks/useSeo.js";

const MainPage = () => {
  // Remember the visitor's theme choice (dark by default)
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem("theme") !== "light";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      /* storage not available */
    }
  }, [isDark]);

  const colors = getColors(isDark);

  // `loading` is true only during the first load of projects, in-working projects and certificates
  const {
    loading,
    hero,
    projects,
    certificates,
    portfolioSections,
  } = useContext(Context) || {};

  useSeo({ hero, projects, certificates, portfolioSections });

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: colors.pageBg,
        backgroundSize: colors.pageBgSize,
        backgroundAttachment: "fixed",
        color: colors.text,
        transition: "background-color 200ms ease, color 200ms ease",
      }}
    >
      <GlobalStyles
        styles={{
          html: { scrollBehavior: "smooth" },
          "::selection": {
            backgroundColor: isDark ? "rgba(43,255,136,0.28)" : "rgba(18,201,100,0.18)",
          },
          "body": {
            margin: 0,
            backgroundColor: colors.bg,
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
          },
          ".skip-link": {
            position: "fixed",
            left: 16,
            top: -80,
            zIndex: 3000,
            paddingLeft: 16,
            paddingRight: 16,
            paddingTop: 8,
            paddingBottom: 8,
            borderRadius: "10px",
            color: colors.highlight,
            background: colors.accentSolid,
            textDecoration: "none",
            transition: "top 150ms ease",
          },
          ".skip-link:focus": { top: 16 },
          "@media (prefers-reduced-motion: reduce)": {
            html: { scrollBehavior: "auto" },
          },
        }}
      />

      <ScrollProgress isDark={isDark} />

      <Box component="a" href="#main-content" className="skip-link">
        Skip to main content
      </Box>

      {/* Full-screen loading screen: fades out when the data is ready */}
      <Loader loading={Boolean(loading)} isDark={isDark} />

      <Header isDark={isDark} onThemeToggle={() => setIsDark((prev) => !prev)} />

      <main id="main-content">
        <WarningBanner isDark={isDark} />
        <Reveal y={12}>
          <Hero isDark={isDark} data={hero} />
        </Reveal>
        <Stats isDark={isDark} />
        <Reveal>
          <About isDark={isDark} />
        </Reveal>
        <Reveal>
          <PortfolioSections isDark={isDark} />
        </Reveal>
        <Reveal>
          <InWorkingProject isDark={isDark} />
        </Reveal>
        <Reveal>
          <Projects isDark={isDark} />
        </Reveal>
        <Reveal>
          <Skills isDark={isDark} />
        </Reveal>
        <Reveal>
          <Certifications isDark={isDark} />
        </Reveal>
        <Reveal>
          <Contact isDark={isDark} />
        </Reveal>
        <Footer isDark={isDark} />
      </main>

      <BackToTop isDark={isDark} />
    </Box>
  );
};

export default MainPage;
