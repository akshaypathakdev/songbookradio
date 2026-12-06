import { getSitemap as buildSitemap } from "../services/sitemap.service.js";

export const getSitemap = async (req, res, next) => {
  try {
    const xml = await buildSitemap();

    res.set("Content-Type", "application/xml; charset=utf-8");

    return res.status(200).send(xml);
  } catch (error) {
    return next(error);
  }
};
