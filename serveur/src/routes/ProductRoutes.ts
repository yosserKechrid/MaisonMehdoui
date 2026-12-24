
import { Router } from "express";

import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/ProductController";

import { requireAuth } from "../middleware/AuthMiddleware";

const router = Router();

// Routes publiques : nécessaires au site vitrine
router.get("/", getProducts);
router.get("/:id", getProductById);

// Routes réservées à l'administrateur
router.post("/", requireAuth, createProduct);
router.put("/:id", requireAuth, updateProduct);
router.delete("/:id", requireAuth, deleteProduct);

export default router;
