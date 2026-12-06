import { findSongBySlug } from "../repositories/songFile.repository.js";
import { getFile } from "./b2.service.js";

// Get lyrics
export const getSongLyrics = async (slug) => {
  const song = await findSongBySlug(slug);

  if (!song) {
    return {
      type: "song-not-found",
    };
  }

  const fileData = song.lyrics;

  if (!fileData?.key) {
    return {
      type: "file-not-found",
    };
  }

  let file;

  try {
    file = await getFile(fileData.key);
  } catch (error) {
    return {
      type: "file-error",
      error,
    };
  }

  return {
    type: "stream",
    body: file.Body,
    contentType: fileData.contentType,
  };
};

// Get artwork
export const getSongArtwork = async (slug) => {
  const song = await findSongBySlug(slug);

  if (!song?.artwork) {
    return null;
  }

  // External artwork
  if (song.artwork.source === "external" && song.artwork.url) {
    let artworkUrl;

    try {
      artworkUrl = new URL(song.artwork.url);
    } catch {
      return {
        type: "invalid-url",
      };
    }

    if (!["http:", "https:"].includes(artworkUrl.protocol)) {
      return {
        type: "invalid-url",
      };
    }

    return {
      type: "redirect",
      url: artworkUrl.href,
    };
  }

  // Uploaded artwork, including older records without source
  if (song.artwork.key) {
    let file;

    try {
      file = await getFile(song.artwork.key);
    } catch (error) {
      return {
        type: "stream-error",
        error,
      };
    }

    return {
      type: "stream",
      body: file.Body,
      contentType: song.artwork.contentType,
    };
  }

  return null;
};
