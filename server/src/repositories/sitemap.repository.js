import Song from "../models/song.model.js";

export const findSongsForSitemap = async () => {
    return Song.find()
        .select("slug updatedAt")
        .sort({ updatedAt: -1 })
        .lean();
};
