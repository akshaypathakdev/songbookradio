
import express from "express";

import {
    addSongToCategory,
    getCategorySongs,
    removeSongFromCategory,
} from "../controllers/categorySong.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";
import {
    validateCategoryParam,
    validateCategorySongParams,
    validateCategorySongsQuery,
} from "../middlewares/validators/categorySong.validator.js";

const router = express.Router();

// Public routes
router.get(
    "/:categoryId/songs",
    validateCategoryParam,
    validateCategorySongsQuery,
    getCategorySongs,
);

// Protected admin routes
router.post(
    "/:categoryId/songs/:songId",
    authMiddleware,
    validateCategorySongParams,
    addSongToCategory,
);

router.delete(
    "/:categoryId/songs/:songId",
    authMiddleware,
    validateCategorySongParams,
    removeSongFromCategory,
);

export default router;
