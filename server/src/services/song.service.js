import { randomUUID } from "node:crypto";

import {
  createSong as saveNewSong,
  deleteSongAndMemberships,
  findSongById,
  findSongBySlug,
  generateUniqueSlug,
  getSongs as fetchSongs,
  getSongsByAlphabet as fetchSongsByAlphabet,
  saveSong,
} from "../repositories/song.repository.js";
import { deleteFile, uploadFile } from "./b2.service.js";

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

    const externalArtworkUrl = artworkUrl || "";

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
      singers,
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
  return fetchSongs(query.search, query.page, query.limit);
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

    const artworkUrlProvided = artworkUrl !== undefined;
    const externalArtworkUrl = artworkUrl || "";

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

    if (singers !== undefined) {
      song.singers = singers;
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

// Get songs by starting letter with pagination
export const getSongsByAlphabet = async (letter, query) => {
  return fetchSongsByAlphabet(letter, query.page, query.limit);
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
