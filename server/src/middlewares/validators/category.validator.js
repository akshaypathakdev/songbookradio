import { body, param, query } from "express-validator";

import {
    handleValidationErrors,
    normalizePagination,
} from "./common.validator.js";

// Validate category name
const validateName = () =>
    body("name")
        .isString()
        .withMessage("Category name must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Category name is required.")
        .bail()
        .isLength({ max: 100 })
        .withMessage("Category name cannot exceed 100 characters.");

// Validate external artwork URL
const validateArtworkUrl = () =>
    body("artworkUrl")
        .optional()
        .isString()
        .withMessage("Artwork URL must be a string.")
        .bail()
        .trim()
        .custom((value) => {
            if (!value) {
                return true;
            }

            const url = new URL(value);

            return (
                ["http:", "https:"].includes(url.protocol) &&
                !url.username &&
                !url.password
            );
        })
        .withMessage("Please provide a valid HTTP or HTTPS artwork URL.");

const validateBodyObject = body().custom((value) => {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}).withMessage("Request body must be an object.");

const validateArtworkSelection = body().custom((value, { req }) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return true;
    }

    const artworkUrl =
        typeof value.artworkUrl === "string" ? value.artworkUrl.trim() : "";

    if (req.file && artworkUrl) {
        throw new Error(
            "Provide either an artwork upload or an artwork URL, not both.",
        );
    }

    if (
        value.removeArtwork === "true" &&
        (req.file || (value.artworkUrl !== undefined && artworkUrl))
    ) {
        throw new Error(
            "Artwork removal cannot be combined with new artwork.",
        );
    }

    return true;
});

export const validateCategoryId = [
    param("id")
        .isMongoId()
        .withMessage("Invalid category ID."),

    handleValidationErrors,
];

export const validateCategoryListQuery = [
    query("page")
        .optional({ values: "falsy" })
        .isInt()
        .withMessage("Page must be a number."),

    query("limit")
        .optional({ values: "falsy" })
        .isInt()
        .withMessage("Limit must be a number."),

    query("search")
        .optional()
        .isString()
        .withMessage("Search query must be a string."),

    handleValidationErrors,
    normalizePagination(10, 100),
];

export const validateCreateCategory = [
    validateBodyObject,

    validateName(),

    body("description")
        .optional()
        .isString()
        .withMessage("Category description must be a string.")
        .bail()
        .isLength({ max: 500 })
        .withMessage("Category description cannot exceed 500 characters."),

    validateArtworkUrl(),

    body().custom((value, { req }) => {
        if (!value || typeof value !== "object" || Array.isArray(value)) {
            return true;
        }

        const artworkUrl =
            typeof value.artworkUrl === "string" ? value.artworkUrl.trim() : "";

        if (req.file && artworkUrl) {
            throw new Error(
                "Provide either an artwork upload or an artwork URL, not both.",
            );
        }

        return true;
    }),

    handleValidationErrors,
];

// Validate input before uploading anything to B2
export const validateUpdateCategory = [
    validateBodyObject,

    body("name")
        .optional()
        .isString()
        .withMessage("Category name must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Category name cannot be empty.")
        .bail()
        .isLength({ max: 100 })
        .withMessage("Category name cannot exceed 100 characters."),

    body("description")
        .optional()
        .isString()
        .withMessage("Category description must be a string.")
        .bail()
        .isLength({ max: 500 })
        .withMessage("Category description cannot exceed 500 characters."),

    validateArtworkUrl(),

    body("removeArtwork")
        .optional()
        .isIn(["true", "false"])
        .withMessage('removeArtwork must be either "true" or "false".'),

    validateArtworkSelection,

    handleValidationErrors,
];
