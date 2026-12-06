import Song from "../models/song.model.js";

export const findSongBySlug = async (slug) => {
  return Song.findOne({ slug });
};
