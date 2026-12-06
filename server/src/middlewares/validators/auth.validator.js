import { body } from "express-validator";

import { handleValidationErrors } from "./common.validator.js";

export const validateLogin = [
  body("email")
    .isString()
    .withMessage("Email must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Email is required."),

  body("password")
    .isString()
    .withMessage("Password must be a string.")
    .bail()
    .notEmpty()
    .withMessage("Password is required."),

  handleValidationErrors,
];
