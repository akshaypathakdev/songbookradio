import CategorySong from "../models/categorySong.model.js";
import Song from "../models/song.model.js";

// Generate URL-friendly slug
const generateSlug = (title) => {
  return (
    title
      .normalize("NFC")
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "") || "song"
  );
};

// Generate unique slug
export const generateUniqueSlug = async (title, excludeId = null) => {
  const baseSlug = generateSlug(title);
  let slug = baseSlug;
  let counter = 1;

  while (
    await Song.exists({
      slug,
      ...(excludeId && { _id: { $ne: excludeId } }),
    })
  ) {
    slug = `${baseSlug}-${counter++}`;
  }

  return slug;
};

export const createSong = async (songData) => {
  return Song.create(songData);
};

// Escape special regex characters
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export const getSongs = async (search, page, limit) => {
  const filter = search
    ? {
      $or: [
        { title: { $regex: escapeRegex(search), $options: "i" } },
        { singers: { $regex: escapeRegex(search), $options: "i" } },
        { albumOrMovie: { $regex: escapeRegex(search), $options: "i" } },
        { musicDirector: { $regex: escapeRegex(search), $options: "i" } },
        { lyricist: { $regex: escapeRegex(search), $options: "i" } },
      ],
    }
    : {};

  const aggregate = Song.aggregate([
    {
      $match: filter,
    },
    {
      $sort: {
        createdAt: -1,
        _id: -1,
      },
    },
    {
      $project: {
        lyrics: 0,
      },
    },
  ]);

  return Song.aggregatePaginate(aggregate, {
    page,
    limit,
  });
};

// Get songs starting with a specific letter
export const getSongsByAlphabet = async (letter, page, limit) => {
  const aggregate = Song.aggregate([
    {
      $match: {
        title: {
          $regex: `^${escapeRegex(letter)}`,
          $options: "i",
        },
      },
    },
    {
      $addFields: {
        normalizedTitle: {
          $toLower: "$title",
        },
      },
    },
    {
      $sort: {
        normalizedTitle: 1,
        _id: 1,
      },
    },
    {
      $project: {
        lyrics: 0,
        normalizedTitle: 0,
      },
    },
  ]);

  return Song.aggregatePaginate(aggregate, {
    page,
    limit,
  });
};

export const findSongBySlug = async (slug) => {
  return Song.findOne({ slug });
};

export const findSongById = async (id) => {
  return Song.findById(id);
};

export const saveSong = async (song) => {
  return song.save();
};

export const deleteSongAndMemberships = async (id) => {
  const song = await Song.findById(id);

  if (!song) {
    return song;
  }

  await song.deleteOne();

  // Remove song from all categories.
  await CategorySong.deleteMany({
    songId: song._id,
  });

  return song;
};
