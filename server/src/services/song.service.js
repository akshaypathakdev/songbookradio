import { randomUUID } from "node:crypto";

import {
  createSong as saveNewSong,
  deleteSongAndMemberships,
  findSongById,
  findSongBySlug,
  generateUniqueSlug,
  getSongs as fetchSongs,
  saveSong,
} from "../repositories/song.repository.js";
import { deleteFile, uploadFile } from "./b2.service.js";

// Parse singers from multipart form data
const parseSingers = (singers) => {
  if (typeof singers === "string") {
    try {
      singers = JSON.parse(singers);
    } catch {
      singers = [singers];
    }
  }

  if (!Array.isArray(singers)) {
    const error = new Error("Singers must be an array.");
    error.statusCode = 400;
    throw error;
  }

  if (singers.some((singer) => typeof singer !== "string" || !singer.trim())) {
    const error = new Error("Singer names must be non-empty strings.");
    error.statusCode = 400;
    throw error;
  }

  return singers.map((singer) => singer.trim());
};

// Validate external artwork URL
const isValidArtworkUrl = (value) => {
  try {
    const url = new URL(value);

    return (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
};

// Upload lyrics to B2
const uploadLyrics = async (lyrics, slug) => {
  const key = `songs/${slug}/lyrics-${randomUUID()}.md`;

  await uploadFile({
    key,
    body: Buffer.from(lyrics, "utf-8"),
    contentType: "text/markdown; charset=utf-8",
  });

  return {
    key,
    contentType: "text/markdown",
  };
};

// Upload artwork to B2
const uploadArtwork = async (file, slug) => {
  const extensions = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
  };

  const extension = extensions[file.mimetype];

  if (!extension) {
    const error = new Error("Unsupported artwork format.");
    error.statusCode = 400;
    throw error;
  }

  const key = `songs/${slug}/artwork-${randomUUID()}${extension}`;

  await uploadFile({
    key,
    body: file.buffer,
    contentType: file.mimetype,
  });

  return {
    source: "upload",
    key,
    contentType: file.mimetype,
  };
};

// Safely delete old B2 files
const cleanupFiles = async (keys) => {
  for (const key of keys) {
    if (!key) continue;

    try {
      await deleteFile(key);
    } catch (error) {
      console.error(`Failed to delete B2 file ${key}:`, error.message);
    }
  }
};

// Create song
export const createSong = async (body, file) => {
  const uploadedKeys = [];

  try {
    const {
      title,
      language,
      albumOrMovie,
      musicDirector,
      singers,
      lyrics,
      lyricist,
      artworkUrl,
    } = body;

    const parsedSingers = parseSingers(singers);
    const externalArtworkUrl = artworkUrl?.trim() || "";

    if (parsedSingers.length === 0) {
      const error = new Error("At least one singer is required.");
      error.statusCode = 400;
      throw error;
    }

    if (typeof lyrics !== "string" || !lyrics.trim()) {
      const error = new Error("Lyrics are required.");
      error.statusCode = 400;
      throw error;
    }

    if (file && externalArtworkUrl) {
      const error = new Error(
        "Provide either an artwork upload or an artwork URL, not both.",
      );
      error.statusCode = 400;
      throw error;
    }

    if (externalArtworkUrl && !isValidArtworkUrl(externalArtworkUrl)) {
      const error = new Error(
        "Please provide a valid HTTP or HTTPS artwork URL.",
      );
      error.statusCode = 400;
      throw error;
    }

    const slug = await generateUniqueSlug(title);

    const lyricsFile = await uploadLyrics(lyrics, slug);
    uploadedKeys.push(lyricsFile.key);

    let artworkData;

    if (file) {
      artworkData = await uploadArtwork(file, slug);
      uploadedKeys.push(artworkData.key);
    } else if (externalArtworkUrl) {
      artworkData = {
        source: "external",
        url: externalArtworkUrl,
      };
    }

    return await saveNewSong({
      title,
      slug,
      language,
      albumOrMovie,
      musicDirector,
      singers: parsedSingers,
      artwork: artworkData,
      lyrics: lyricsFile,
      lyricist,
    });
  } catch (error) {
    await cleanupFiles(uploadedKeys);
    throw error;
  }
};

// Get all songs with search and pagination
export const getSongs = async (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);

  const limit = Math.min(
    50,
    Math.max(1, parseInt(query.limit, 10) || 10)
  );

  if (
    query.search !== undefined &&
    typeof query.search !== "string"
  ) {
    const error = new Error("Invalid search query.");
    error.statusCode = 400;
    throw error;
  }

  const search = query.search?.trim();

  if (search && search.length > 100) {
    const error = new Error("Search query cannot exceed 100 characters.");
    error.statusCode = 400;
    throw error;
  }

  return fetchSongs(search, page, limit);
};


// Get song by slug
export const getSongBySlug = async (slug) => {
  return findSongBySlug(slug);
};

// Update song
export const updateSong = async (id, body, file) => {
  const uploadedKeys = [];

  try {
    const song = await findSongById(id);

    if (!song) {
      return song;
    }

    const {
      title,
      language,
      albumOrMovie,
      musicDirector,
      lyricist,
      singers,
      lyrics,
      artworkUrl,
      removeArtwork,
    } = body;

    // Validate all input before uploading anything to B2

    let parsedSingers;

    if (singers !== undefined) {
      parsedSingers = parseSingers(singers);

      if (parsedSingers.length === 0) {
        const error = new Error("At least one singer is required.");
        error.statusCode = 400;
        throw error;
      }
    }

    if (lyrics !== undefined) {
      if (typeof lyrics !== "string" || !lyrics.trim()) {
        const error = new Error("Lyrics cannot be empty.");
        error.statusCode = 400;
        throw error;
      }
    }

    const artworkUrlProvided = artworkUrl !== undefined;
    const externalArtworkUrl = artworkUrl?.trim() || "";

    if (file && artworkUrlProvided && externalArtworkUrl) {
      const error = new Error(
        "Provide either an artwork upload or an artwork URL, not both.",
      );
      error.statusCode = 400;
      throw error;
    }

    if (
      artworkUrlProvided &&
      externalArtworkUrl &&
      !isValidArtworkUrl(externalArtworkUrl)
    ) {
      const error = new Error(
        "Please provide a valid HTTP or HTTPS artwork URL.",
      );
      error.statusCode = 400;
      throw error;
    }

    if (
      removeArtwork !== undefined &&
      !["true", "false"].includes(removeArtwork)
    ) {
      const error = new Error("Invalid removeArtwork value.");
      error.statusCode = 400;
      throw error;
    }

    if (
      removeArtwork === "true" &&
      (file || (artworkUrlProvided && externalArtworkUrl))
    ) {
      const error = new Error(
        "Artwork removal cannot be combined with new artwork.",
      );
      error.statusCode = 400;
      throw error;
    }

    // Apply metadata changes
    if (title !== undefined) {
      song.title = title;
      song.slug = await generateUniqueSlug(title, song._id);
    }

    const allowedFields = [
      "language",
      "albumOrMovie",
      "musicDirector",
      "lyricist",
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        song[field] = body[field];
      }
    }

    if (parsedSingers !== undefined) {
      song.singers = parsedSingers;
    }

    const oldKeys = [];

    // Upload replacement lyrics
    if (lyrics !== undefined) {
      const newLyrics = await uploadLyrics(lyrics, song.slug);
      uploadedKeys.push(newLyrics.key);

      if (song.lyrics?.key) {
        oldKeys.push(song.lyrics.key);
      }

      song.lyrics = newLyrics;
    }

    // Update artwork
    const oldArtworkKey = song.artwork?.key;

    if (file) {
      const newArtwork = await uploadArtwork(file, song.slug);
      uploadedKeys.push(newArtwork.key);

      if (oldArtworkKey) {
        oldKeys.push(oldArtworkKey);
      }

      song.artwork = newArtwork;
    } else if (artworkUrlProvided) {
      if (oldArtworkKey) {
        oldKeys.push(oldArtworkKey);
      }

      song.artwork = externalArtworkUrl
        ? {
          source: "external",
          url: externalArtworkUrl,
        }
        : undefined;
    } else if (removeArtwork === "true") {
      if (oldArtworkKey) {
        oldKeys.push(oldArtworkKey);
      }

      song.artwork = undefined;
    }

    await saveSong(song);

    // Delete old files only after the database update succeeds
    await cleanupFiles(oldKeys);

    return song;
  } catch (error) {
    await cleanupFiles(uploadedKeys);
    throw error;
  }
};


// Delete song
export const deleteSong = async (id) => {
  const song = await deleteSongAndMemberships(id);

  if (song) {
    await cleanupFiles([
      song.artwork?.key,
      song.lyrics?.key,
    ]);
  }

  return song;
};
