const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export const fileFilter = (req, file, cb) => {
  if (!allowedTypes.has(file.mimetype)) {
    const error = new Error("Only JPEG, PNG, and WebP images are allowed.");
    error.code = "INVALID_FILE_TYPE";
    return cb(error);
  }

  cb(null, true);
};

export const uploadLimits = {
  fileSize: 5 * 1024 * 1024,
  files: 1,
  fields: 20,
  parts: 21,
  fieldSize: 1024 * 1024,
};
