import multer from "multer";
import { getEnv } from "../config/app-config";
import { ValidationError } from "../utils/errors";
import { ACCEPTED_IMAGE_TYPES } from "../types/constants";

const maxBytes = getEnv().MAX_FILE_SIZE_MB * 1024 * 1024;

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.mimetype)) {
      cb(new ValidationError(`Unsupported file type: ${file.mimetype}`));
      return;
    }
    cb(null, true);
  },
});
