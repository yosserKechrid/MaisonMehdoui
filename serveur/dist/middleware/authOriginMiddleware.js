export const requireDashboardOrigin = (req, res, next) => {
    const expectedOrigin = process.env.DASHBOARD_ORIGIN;
    const origin = req.get("Origin");
    if (!expectedOrigin || !origin || origin !== expectedOrigin) {
        return res.status(403).json({
            message: "Origine non autorisée.",
        });
    }
    next();
};
