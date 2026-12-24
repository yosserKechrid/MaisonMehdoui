
import { Router } from "express";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/CategoryController";

import { requireAuth } from "../middleware/AuthMiddleware";

const router = Router();

// Consultation publique
router.get("/", getCategories);

// Actions administrateur uniquement
router.post("/", requireAuth, createCategory);
router.put("/:id", requireAuth, updateCategory);
router.delete("/:id", requireAuth, deleteCategory);

export default router;
