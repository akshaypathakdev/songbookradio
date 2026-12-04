
import express from "express";

import {
    addSongToCategory,
    getCategorySongs,
    removeSongFromCategory,
} from "../controllers/categorySong.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

// Public routes
router.get("/:categoryId/songs", getCategorySongs);

// Protected admin routes
router.post(
    "/:categoryId/songs/:songId",
    authMiddleware,
    addSongToCategory,
);

router.delete(
    "/:categoryId/songs/:songId",
    authMiddleware,
    removeSongFromCategory,
);

export default router;
