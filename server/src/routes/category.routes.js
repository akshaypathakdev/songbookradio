import express from "express";

import {
    createCategory,
    getCategories,
    getCategoryBySlug,
    updateCategory,
    deleteCategory,
} from "../controllers/category.controller.js";
import { getCategoryArtwork } from "../controllers/categoryFile.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

// Public routes
router.get("/", getCategories);
router.get("/:slug", getCategoryBySlug);
router.get("/:slug/artwork", getCategoryArtwork);

// Protected admin routes
router.post(
    "/",
    authMiddleware,
    upload.single("artwork"),
    createCategory,
);

router.patch(
    "/:id",
    authMiddleware,
    upload.single("artwork"),
    updateCategory,
);

router.delete("/:id", authMiddleware, deleteCategory);

export default router;
