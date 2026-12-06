import express from "express";

import {
    createCategory,
    getCategories,
    getCategoryBySlug,
    updateCategory,
    deleteCategory,
} from "../controllers/category.controller.js";
import { getCategoryArtwork } from "../controllers/categoryFile.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";
import {
    validateCategoryId,
    validateCategoryListQuery,
    validateCreateCategory,
    validateUpdateCategory,
} from "../middlewares/validators/category.validator.js";

const router = express.Router();

// Public routes
router.get("/", validateCategoryListQuery, getCategories);
router.get("/:slug", getCategoryBySlug);
router.get("/:slug/artwork", getCategoryArtwork);

// Protected admin routes
router.post(
    "/",
    authMiddleware,
    upload.single("artwork"),
    validateCreateCategory,
    createCategory,
);

router.patch(
    "/:id",
    authMiddleware,
    upload.single("artwork"),
    validateCategoryId,
    validateUpdateCategory,
    updateCategory,
);

router.delete(
    "/:id",
    authMiddleware,
    validateCategoryId,
    deleteCategory,
);

export default router;
