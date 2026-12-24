
import { Router } from "express";

import {
  createSale,
  getSales,
  getSaleById,
} from "../controllers/SaleController";

import { requireAuth } from "../middleware/AuthMiddleware";

const router = Router();

router.use(requireAuth);

router.post("/", createSale);
router.get("/", getSales);
router.get("/:id", getSaleById);

export default router;
