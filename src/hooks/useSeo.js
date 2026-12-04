import { useEffect } from "react";
import site from "../config/site.js";

const SITE_URL = (import.meta.env.VITE_SITE_URL || site.url).replace(/\/$/, "");
const absolute = (value) => {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE_URL}${value.startsWith("/") ? "" : "/"}${value}`;
};

const setMeta = (attribute, key, content) => {
  if (!content) return;
  let node = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attribute, key);
    document.head.appendChild(node);
  }
  node.setAttribute("content", content);
};

const setLink = (rel, href) => {
  if (!href) return;
  let node = document.head.querySelector(`link[rel="${rel}"]`);
  if (!node) {
    node = document.createElement("link");
    node.setAttribute("rel", rel);
    document.head.appendChild(node);
  }
  node.setAttribute("href", href);
};

const projectItem = (project, index) => ({
  "@type": "ListItem",
  position: index + 1,
  item: {
    "@type": "CreativeWork",
    name: project.title,
    description: project.description || undefined,
    url: project.liveUrl || project.githubUrl || `${SITE_URL}/#projects`,
    image: project.image ? absolute(project.image) : undefined,
    keywords: Array.isArray(project.tech) ? project.tech.join(", ") : undefined,
    creator: { "@id": `${SITE_URL}/#person` },
  },
});

const certificateItem = (certificate, index) => ({
  "@type": "ListItem",
  position: index + 1,
  item: {
    "@type": "EducationalOccupationalCredential",
    name: certificate.title,
    credentialCategory: "certificate",
    recognizedBy: certificate.issuer
      ? { "@type": "Organization", name: certificate.issuer }
      : undefined,
    url: certificate.credentialUrl || undefined,
    dateCreated: certificate.date || undefined,
    about: Array.isArray(certificate.skills) ? certificate.skills.join(", ") : undefined,
  },
});

/**
 * Keeps the document head in sync with the portfolio data.
 * Static SEO lives in index.html; this adds fresh, data-driven meta tags
 * and JSON-LD once the API has answered.
 */
export default function useSeo({ hero, projects = [], certificates = [], portfolioSections } = {}) {
  useEffect(() => {
    const title = site.title;
    const description =
      hero?.paragraph?.trim() && hero.paragraph.trim().length > 60
        ? hero.paragraph.trim()
        : site.description;
    const faqs = Array.isArray(portfolioSections?.faqs) ? portfolioSections.faqs : [];
    const services = Array.isArray(portfolioSections?.services) ? portfolioSections.services : [];

    document.title = title;
    document.documentElement.lang = "en";

    setMeta("name", "description", description);
    setMeta("name", "keywords", site.keywords.join(", "));
    setMeta("name", "author", site.name);
    setMeta("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");

    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", site.name);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", `${SITE_URL}/`);
    setMeta("property", "og:image", absolute(site.image));
    setMeta("property", "og:image:alt", `${site.name} — ${site.role}`);
    setMeta("property", "og:locale", "en_PK");

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", absolute(site.image));
    setMeta("name", "twitter:image:alt", `${site.name} — ${site.role}`);

    setLink("canonical", `${SITE_URL}/`);

    const graph = [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: site.name,
        description: site.description,
        inLanguage: "en-PK",
        publisher: { "@id": `${SITE_URL}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: site.name,
        alternateName: site.shortName,
        url: `${SITE_URL}/`,
        image: absolute(site.profileImage),
        jobTitle: site.role,
        description: site.longDescription,
        email: `mailto:${site.email}`,
        telephone: site.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: site.location.city,
          addressRegion: site.location.region,
          addressCountry: site.location.countryCode,
        },
        knowsAbout: site.knowsAbout,
        sameAs: [site.socials.github, site.socials.linkedin],
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: `${SITE_URL}/`,
        name: title,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#person` },
        mainEntity: { "@id": `${SITE_URL}/#person` },
        breadcrumb: { "@id": `${SITE_URL}/#breadcrumb` },
        dateModified: new Date().toISOString(),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}/#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_URL}/`,
          },
        ],
      },
    ];

    if (services.length > 0) {
      graph.push({
        "@type": "ItemList",
        "@id": `${SITE_URL}/#services`,
        name: `Services offered by ${site.name}`,
        numberOfItems: services.length,
        itemListElement: services.map((service, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Service",
            name: service.title,
            description: service.description || undefined,
            provider: { "@id": `${SITE_URL}/#person` },
          },
        })),
      });
    }

    if (projects.length > 0) {
      graph.push({
        "@type": "ItemList",
        "@id": `${SITE_URL}/#projects`,
        name: `Projects by ${site.name}`,
        numberOfItems: projects.length,
        itemListElement: projects.map(projectItem),
      });
    }

    if (certificates.length > 0) {
      graph.push({
        "@type": "ItemList",
        "@id": `${SITE_URL}/#certifications`,
        name: `Certifications earned by ${site.name}`,
        numberOfItems: certificates.length,
        itemListElement: certificates.map(certificateItem),
      });
    }

    if (faqs.length > 0) {
      graph.push({
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      });
    }

    // Reuse the static JSON-LD block from index.html so crawlers see one graph
    // instead of two duplicate graphs. Update it with the live portfolio data.
    let script = document.getElementById("seo-json-ld")
      || document.head.querySelector('script[type="application/ld+json"]');

    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }

    script.id = "seo-json-ld";

    try {
      script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
    } catch {
      // Never let structured data break the page.
    }
  }, [hero, projects, certificates, portfolioSections]);
}
