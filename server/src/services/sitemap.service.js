import { findSongsForSitemap } from "../repositories/sitemap.repository.js";

const SITE_URL = process.env.SITE_URL.replace(/\/+$/, "");

const escapeXml = (value) => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
};

export const getSitemap = async () => {
  const songs = await findSongsForSitemap();

  const staticUrls = [
    `${SITE_URL}/`,
    `${SITE_URL}/about`,
    ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(
      (letter) => `${SITE_URL}/songs/alphabet/${letter}`,
    ),
  ];

  const songUrls = songs.map((song) => {
    const lastmod = song.updatedAt
      ? `<lastmod>${song.updatedAt.toISOString()}</lastmod>`
      : "";

    return `
        <url>
          <loc>${escapeXml(`${SITE_URL}/lyrics/${song.slug}`)}</loc>
          ${lastmod}
        </url>
      `;
  });

  const staticUrlEntries = staticUrls.map(
    (url) => `
        <url>
          <loc>${escapeXml(url)}</loc>
        </url>
      `,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        ${staticUrlEntries.join("")}
        ${songUrls.join("")}
      </urlset>
    `;
};