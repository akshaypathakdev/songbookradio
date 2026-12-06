import { param, query } from "express-validator";

import {
    handleValidationErrors,
    normalizePagination,
} from "./common.validator.js";

export const validateCategorySongParams = [
    param("categoryId")
        .isMongoId()
        .withMessage("Invalid category ID."),

    param("songId")
        .isMongoId()
        .withMessage("Invalid song ID."),

    handleValidationErrors,
];

export const validateCategoryParam = [
    param("categoryId")
        .isMongoId()
        .withMessage("Invalid category ID."),

    handleValidationErrors,
];

export const validateCategorySongsQuery = [
    query("page")
        .optional({ values: "falsy" })
        .isInt()
        .withMessage("Page must be a number."),

    query("limit")
        .optional({ values: "falsy" })
        .isInt()
        .withMessage("Limit must be a number."),

    handleValidationErrors,
    normalizePagination(20, 100),
];
