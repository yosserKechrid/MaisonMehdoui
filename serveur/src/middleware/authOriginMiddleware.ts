
import type { Request, Response, NextFunction } from "express";

export const requireDashboardOrigin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const expectedOrigin = process.env.DASHBOARD_ORIGIN;
  const origin = req.get("Origin");

  if (!expectedOrigin || !origin || origin !== expectedOrigin) {
    return res.status(403).json({
      message: "Origine non autorisée.",
    });
  }

  next();
};
