export const SITE_URL = "https://songbookradio.vercel.app";

export const getCanonicalUrl = (path) =>
  new URL(path, SITE_URL).toString();
