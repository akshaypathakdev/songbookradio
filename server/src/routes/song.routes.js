import express from "express";

import {
  createSong,
  getSongs,
  getSongsByAlphabet,
  getSongBySlug,
  updateSong,
  deleteSong,
} from "../controllers/song.controller.js";

import {
  validateSongId,
  validateCreateSong,
  validateSongListQuery,
  validateAlphabetSongsQuery,
  validateUpdateSong,
} from "../middlewares/validators/song.validator.js";

import {
  getSongLyrics,
  getSongArtwork,
} from "../controllers/songFile.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";

const router = express.Router();

// Public routes
router.get("/", validateSongListQuery, getSongs);

router.get(
  "/alphabet/:letter",
  validateAlphabetSongsQuery,
  getSongsByAlphabet,
);

router.get("/:slug/lyrics", getSongLyrics);
router.get("/:slug/artwork", getSongArtwork);
router.get("/:slug", getSongBySlug);

// Protected admin routes
router.post(
  "/",
  authMiddleware,
  upload.single("artwork"),
  validateCreateSong,
  createSong,
);

router.patch(
  "/:id",
  authMiddleware,
  upload.single("artwork"),
  validateSongId,
  validateUpdateSong,
  updateSong,
);

router.delete("/:id", authMiddleware, validateSongId, deleteSong);

export default router;
