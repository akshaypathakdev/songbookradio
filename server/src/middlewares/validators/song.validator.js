import { body, param, query } from "express-validator";

import {
  handleValidationErrors,
  normalizePagination,
} from "./common.validator.js";

// Parse singers from multipart form data
// Convert multipart singers string into an array
const parseSingers = (value) => {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const validateOptionalString = (field, maxLength = 150) =>
  body(field)
    .optional()
    .isString()
    .withMessage(`${field} must be a string.`)
    .bail()
    .trim()
    .isLength({ max: maxLength })
    .withMessage(`${field} cannot exceed ${maxLength} characters.`);

// Validate external artwork URL
const validateArtworkUrl = () =>
  body("artworkUrl")
    .optional()
    .isString()
    .withMessage("Artwork URL must be a string.")
    .bail()
    .custom((value) => {
      if (value === "") {
        return true;
      }

      const url = new URL(value.trim());

      return (
        ["http:", "https:"].includes(url.protocol) &&
        !url.username &&
        !url.password
      );
    })
    .withMessage("Artwork URL must be a valid HTTP or HTTPS URL.")
    .bail()
    .trim();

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

export const validateSongId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid song ID."),

  handleValidationErrors,
];

export const validateSongListQuery = [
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
    .withMessage("Invalid search query.")
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search query cannot exceed 100 characters."),

  handleValidationErrors,
  normalizePagination(10, 50),
];

export const validateCreateSong = [
  body("title")
    .isString()
    .withMessage("Song title must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Song title is required.")
    .bail()
    .isLength({ max: 200 })
    .withMessage("Song title cannot exceed 200 characters."),

  body("language")
    .isString()
    .withMessage("Language must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Song language is required.")
    .bail()
    .isLength({ max: 50 })
    .withMessage("Language cannot exceed 50 characters."),

  body("singers")
    .customSanitizer(parseSingers)
    .isArray({ min: 1, max: 20 })
    .withMessage("Provide between 1 and 20 singers."),

  body("singers.*")
    .isString()
    .withMessage("Singer names must be strings.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Singer names cannot be empty.")
    .bail()
    .isLength({ max: 100 })
    .withMessage("Singer names cannot exceed 100 characters."),

  body("lyrics")
    .isString()
    .withMessage("Lyrics must be a string.")
    .bail()
    .custom((value) => value.trim().length > 0)
    .withMessage("Lyrics are required."),

  validateOptionalString("albumOrMovie"),
  validateOptionalString("musicDirector"),
  validateOptionalString("lyricist"),

  validateArtworkUrl(),

  body().custom((value, { req }) => {
    const artworkUrl =
      typeof value?.artworkUrl === "string" ? value.artworkUrl.trim() : "";

    if (req.file && artworkUrl) {
      throw new Error(
        "Provide either an artwork upload or an artwork URL, not both.",
      );
    }

    return true;
  }),

  handleValidationErrors,
];

// Validate all input before uploading anything to B2
export const validateUpdateSong = [
  body().custom((value, { req }) => {
    const allowedFields = [
      "title",
      "language",
      "singers",
      "lyrics",
      "albumOrMovie",
      "musicDirector",
      "lyricist",
      "artworkUrl",
      "removeArtwork",
    ];

    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("Request body must be an object.");
    }

    const receivedFields = Object.keys(value);

    const unknownFields = receivedFields.filter(
      (field) => !allowedFields.includes(field),
    );

    if (unknownFields.length > 0) {
      throw new Error(`Unsupported fields: ${unknownFields.join(", ")}`);
    }

    if (receivedFields.length === 0 && !req.file) {
      throw new Error("Provide at least one field to update.");
    }

    return true;
  }),

  body("title")
    .optional()
    .isString()
    .withMessage("Song title must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Song title cannot be empty.")
    .bail()
    .isLength({ max: 200 })
    .withMessage("Song title cannot exceed 200 characters."),

  body("language")
    .optional()
    .isString()
    .withMessage("Language must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Language cannot be empty.")
    .bail()
    .isLength({ max: 50 })
    .withMessage("Language cannot exceed 50 characters."),

  body("singers")
    .optional()
    .customSanitizer(parseSingers)
    .isArray({ min: 1, max: 20 })
    .withMessage("Provide between 1 and 20 singers."),

  body("singers.*")
    .optional()
    .isString()
    .withMessage("Singer names must be strings.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Singer names cannot be empty.")
    .bail()
    .isLength({ max: 100 })
    .withMessage("Singer names cannot exceed 100 characters."),

  body("lyrics")
    .optional()
    .isString()
    .withMessage("Lyrics must be a string.")
    .bail()
    .custom((value) => value.trim().length > 0)
    .withMessage("Lyrics cannot be empty."),

  validateOptionalString("albumOrMovie"),
  validateOptionalString("musicDirector"),
  validateOptionalString("lyricist"),

  validateArtworkUrl(),

  body("removeArtwork")
    .optional()
    .isIn(["true", "false"])
    .withMessage('removeArtwork must be either "true" or "false".'),

  validateArtworkSelection,

  handleValidationErrors,
];

// Validate alphabet song listing query
export const validateAlphabetSongsQuery = [
  param("letter")
    .matches(/^[a-zA-Z]$/)
    .withMessage("Letter must be a single English alphabet character.")
    .bail()
    .toUpperCase(),

  query("page")
    .optional({ values: "falsy" })
    .isInt()
    .withMessage("Page must be a number."),

  query("limit")
    .optional({ values: "falsy" })
    .isInt()
    .withMessage("Limit must be a number."),

  handleValidationErrors,
  normalizePagination(10, 50),
];