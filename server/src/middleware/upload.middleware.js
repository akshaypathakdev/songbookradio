import multer from "multer";

import {
  fileFilter,
  uploadLimits,
} from "../middlewares/validators/upload.validator.js";

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  fileFilter,
  limits: uploadLimits,
});

export default upload;
