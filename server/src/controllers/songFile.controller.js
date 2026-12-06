import { pipeline } from "node:stream/promises";

import {
  getSongArtwork as fetchSongArtwork,
  getSongLyrics as fetchSongLyrics,
} from "../services/songFile.service.js";

const streamSongFile = async (res, fileData, field) => {
  try {
    res.set({
      "Content-Type": fileData.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    });

    await pipeline(fileData.body, res);
  } catch (error) {
    console.error(`Failed to retrieve song ${field}:`, error);

    if (res.headersSent) {
      return res.destroy(error);
    }

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve song file.",
    });
  }
};

// Get lyrics
export const getSongLyrics = async (req, res) => {
  try {
    const result = await fetchSongLyrics(req.params.slug);

    if (result.type === "song-not-found") {
      return res.status(404).json({
        success: false,
        message: "Song not found.",
      });
    }

    if (result.type === "file-not-found") {
      return res.status(404).json({
        success: false,
        message: "Song file not found.",
      });
    }

    if (result.type === "file-error") {
      console.error("Failed to retrieve song lyrics:", result.error);

      if (res.headersSent) {
        return res.destroy(result.error);
      }

      return res.status(500).json({
        success: false,
        message: "Failed to retrieve song file.",
      });
    }

    return streamSongFile(res, result, "lyrics");
  } catch (error) {
    console.error("Failed to retrieve song lyrics:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve song lyrics.",
    });
  }
};

// Get artwork
export const getSongArtwork = async (req, res) => {
  try {
    const artwork = await fetchSongArtwork(req.params.slug);

    if (!artwork) {
      return res.status(404).json({
        success: false,
        message: "Song artwork not found.",
      });
    }

    // External artwork
    if (artwork.type === "invalid-url") {
      return res.status(500).json({
        success: false,
        message: "Invalid artwork URL.",
      });
    }

    if (artwork.type === "redirect") {
      res.set("Cache-Control", "public, max-age=3600");

      return res.redirect(302, artwork.url);
    }

    // Uploaded artwork, including older records without source
    if (artwork.type === "stream-error") {
      console.error("Failed to retrieve song artwork:", artwork.error);

      if (res.headersSent) {
        return res.destroy(artwork.error);
      }

      return res.status(500).json({
        success: false,
        message: "Failed to retrieve song file.",
      });
    }

    if (artwork.type === "stream") {
      return streamSongFile(res, artwork, "artwork");
    }

    return res.status(404).json({
      success: false,
      message: "Song artwork not found.",
    });
  } catch (error) {
    console.error("Failed to retrieve song artwork:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve song artwork.",
    });
  }
};
