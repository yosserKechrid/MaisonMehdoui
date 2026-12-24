
import { Router } from "express";

import {
  upload,
  uploadProductImages,
} from "../controllers/UploadController";

import { requireAuth } from "../middleware/AuthMiddleware";

const router = Router();

router.post(
  "/",
  requireAuth,
  upload.array("images", 5),
  uploadProductImages
);

export default router;
