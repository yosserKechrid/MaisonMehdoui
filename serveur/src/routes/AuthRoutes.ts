
import { Router } from "express";

import * as AuthController from "../controllers/AuthController";
import { requireAuth } from "../middleware/AuthMiddleware";
import { requireDashboardOrigin } from "../middleware/authOriginMiddleware";
import { loginRateLimiter } from "../middleware/rateLimitMiddleware";

const router = Router();

// Connexion
router.post(
  "/login",
  requireDashboardOrigin,
  loginRateLimiter,
  AuthController.login
);

// Renouvellement de session
router.post(
  "/refresh",
  requireDashboardOrigin,
  AuthController.refresh
);

// Déconnexion de la session actuelle
router.post(
  "/logout",
  requireDashboardOrigin,
  AuthController.logout
);

// Révoquer toutes les sessions
router.post(
  "/logout-all",
  requireDashboardOrigin,
  requireAuth,
  AuthController.logoutAll
);

// Profil administrateur
router.get(
  "/me",
  requireAuth,
  AuthController.me
);

export default router;
