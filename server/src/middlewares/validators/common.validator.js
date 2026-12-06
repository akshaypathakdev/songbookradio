import { validationResult } from "express-validator";

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

export const normalizePagination = (defaultLimit, maxLimit) => {
  return (req, res, next) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      maxLimit,
      Math.max(1, parseInt(req.query.limit, 10) || defaultLimit),
    );

    req.validatedQuery = {
      ...req.query,
      page,
      limit,
      search: typeof req.query.search === "string"
        ? req.query.search.trim()
        : req.query.search,
    };

    next();
  };
};
