import { useEffect } from "react";
import { getCanonicalUrl } from "./seoConstants.js";

function setMeta(attribute, value, content) {
  const selector = `meta[${attribute}="${value}"]`;
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, value);
    document.head.appendChild(element);
  }

  element.content = content;
}

function Seo({
  title,
  description,
  canonicalPath,
  robots = "index,follow",
  type = "website",
  image,
  structuredData,
}) {
  const canonicalUrl = getCanonicalUrl(canonicalPath);
  const structuredDataJson = structuredData
    ? JSON.stringify(structuredData).replace(/</g, "\\u003c")
    : "";

  useEffect(() => {
    document.title = title;

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    setMeta("name", "description", description);
    setMeta("name", "robots", robots);
    setMeta("property", "og:type", type);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:site_name", "SongBookRadio");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:url", canonicalUrl);
    setMeta("name", "twitter:card", image ? "summary_large_image" : "summary");

    if (image) {
      setMeta("property", "og:image", image);
      setMeta("name", "twitter:image", image);
      setMeta("property", "og:image:alt", title);
      setMeta("name", "twitter:image:alt", title);
    } else {
      document
        .querySelectorAll(
          'meta[property="og:image"], meta[name="twitter:image"], meta[property="og:image:alt"], meta[name="twitter:image:alt"]',
        )
        .forEach((meta) => meta.remove());
    }

    const existingStructuredData = document.getElementById(
      "seo-structured-data",
    );

    if (structuredDataJson) {
      const script = existingStructuredData || document.createElement("script");
      script.id = "seo-structured-data";
      script.type = "application/ld+json";
      script.textContent = structuredDataJson;

      if (!existingStructuredData) {
        document.head.appendChild(script);
      }
    } else {
      existingStructuredData?.remove();
    }
  }, [
    canonicalUrl,
    description,
    robots,
    image,
    structuredDataJson,
    title,
    type,
  ]);

  return null;
}

export default Seo;
