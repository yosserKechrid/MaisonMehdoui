import * as AuthService from "../services/AuthService";
const COOKIE_NAME = "mm_refresh";
const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
});
const clearCookie = (res) => {
    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api/auth",
    });
};
const getMetadata = (req) => ({
    userAgent: req.get("user-agent") || "",
    ipAddress: req.ip || "",
});
export const login = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        if (typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            password.length > 256) {
            return res.status(400).json({
                message: "Email ou mot de passe invalide.",
            });
        }
        const result = await AuthService.login(email, password, getMetadata(req));
        res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions());
        return res.json({
            accessToken: result.accessToken,
            user: result.user,
            expiresAt: result.expiresAt,
        });
    }
    catch (error) {
        if (error instanceof Error &&
            error.message === "INVALID_CREDENTIALS") {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect.",
            });
        }
        console.error("Login error:", error);
        return res.status(500).json({
            message: "Impossible de se connecter.",
        });
    }
};
export const refresh = async (req, res) => {
    try {
        const token = req.cookies?.[COOKIE_NAME];
        if (!token || typeof token !== "string") {
            clearCookie(res);
            return res.status(401).json({
                message: "Session expirée.",
            });
        }
        const result = await AuthService.refresh(token, getMetadata(req));
        res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions());
        return res.json({
            accessToken: result.accessToken,
            user: result.user,
            expiresAt: result.expiresAt,
        });
    }
    catch (error) {
        clearCookie(res);
        if (error instanceof Error) {
            console.warn("Refresh rejected:", error.message);
        }
        return res.status(401).json({
            message: "Session expirée. Veuillez vous reconnecter.",
        });
    }
};
export const logout = async (req, res) => {
    try {
        const token = req.cookies?.[COOKIE_NAME];
        if (typeof token === "string") {
            await AuthService.logout(token);
        }
        clearCookie(res);
        return res.json({
            message: "Déconnexion réussie.",
        });
    }
    catch (error) {
        console.error("Logout error:", error);
        clearCookie(res);
        return res.status(500).json({
            message: "Erreur pendant la déconnexion.",
        });
    }
};
export const logoutAll = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                message: "Authentification requise.",
            });
        }
        await AuthService.logoutAll(req.userId);
        clearCookie(res);
        return res.json({
            message: "Toutes les sessions ont été révoquées.",
        });
    }
    catch (error) {
        console.error("Logout all error:", error);
        return res.status(500).json({
            message: "Impossible de révoquer les sessions.",
        });
    }
};
export const me = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                message: "Authentification requise.",
            });
        }
        const user = await AuthService.getCurrentUser(req.userId);
        return res.json({ user });
    }
    catch {
        return res.status(401).json({
            message: "Compte administrateur indisponible.",
        });
    }
};
