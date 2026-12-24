
import type { Request, Response, NextFunction } from "express";
import User from "../models/User";
import { verifyAccessToken } from "../services/AuthService";

export interface AuthRequest extends Request {
  userId?: string;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentification requise.",
      });
    }

    const token = authorization.slice(7);

    const payload = verifyAccessToken(token);

    if (
      typeof payload === "string" ||
      !payload.sub ||
      payload.role !== "ADMIN"
    ) {
      return res.status(401).json({
        message: "Session invalide.",
      });
    }

    const user = await User.findOne({
      _id: payload.sub,
      isActive: true,
    }).select("_id");

    if (!user) {
      return res.status(401).json({
        message: "Compte administrateur indisponible.",
      });
    }

    req.userId = user.id.toString();

    next();
  } catch {
    return res.status(401).json({
      message: "Session expirée ou invalide.",
    });
  }
};
