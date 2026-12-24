import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import argon2 from "argon2";
import User from "../models/User";
import RefreshToken from "../models/RefreshToken";
const ACCESS_DURATION = "10m";
const SESSION_DAYS = 7;
const getSecret = () => {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
        throw new Error("JWT_ACCESS_SECRET is missing or too short.");
    }
    return secret;
};
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");
const generateRefreshToken = () => crypto.randomBytes(48).toString("hex");
const getExpiration = () => {
    const date = new Date();
    date.setDate(date.getDate() + SESSION_DAYS);
    return date;
};
const generateAccessToken = (userId) => jwt.sign({ role: "ADMIN" }, getSecret(), {
    subject: userId,
    expiresIn: ACCESS_DURATION,
    issuer: "maison-mehdoui-api",
    audience: "maison-mehdoui-dashboard",
});
const createSession = async (userId, email, metadata) => {
    const refreshToken = generateRefreshToken();
    const expiresAt = getExpiration();
    await RefreshToken.create({
        user: userId,
        tokenHash: hashToken(refreshToken),
        familyId: crypto.randomUUID(),
        expiresAt,
        userAgent: metadata.userAgent || "",
        ipAddress: metadata.ipAddress || "",
    });
    return {
        accessToken: generateAccessToken(userId),
        refreshToken,
        expiresAt,
        user: { id: userId, email },
    };
};
export const login = async (email, password, metadata) => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({
        email: normalizedEmail,
        isActive: true,
    }).select("+passwordHash");
    if (!user) {
        throw new Error("INVALID_CREDENTIALS");
    }
    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) {
        throw new Error("INVALID_CREDENTIALS");
    }
    return createSession(user.id.toString(), user.email, metadata);
};
export const refresh = async (token, metadata) => {
    const oldHash = hashToken(token);
    const stored = await RefreshToken.findOne({
        tokenHash: oldHash,
    });
    if (!stored) {
        throw new Error("INVALID_REFRESH_TOKEN");
    }
    if (stored.revokedAt) {
        await RefreshToken.updateMany({ familyId: stored.familyId, revokedAt: null }, { $set: { revokedAt: new Date() } });
        throw new Error("REFRESH_TOKEN_REUSE");
    }
    if (stored.expiresAt <= new Date()) {
        throw new Error("REFRESH_TOKEN_EXPIRED");
    }
    const user = await User.findOne({
        _id: stored.user,
        isActive: true,
    });
    if (!user) {
        throw new Error("USER_NOT_AVAILABLE");
    }
    const nextToken = generateRefreshToken();
    const nextHash = hashToken(nextToken);
    const now = new Date();
    // Une seule requête peut révoquer ce token.
    const claimed = await RefreshToken.findOneAndUpdate({
        _id: stored._id,
        revokedAt: null,
        expiresAt: { $gt: now },
    }, {
        $set: {
            revokedAt: now,
            replacedByTokenHash: nextHash,
        },
    }, { new: true });
    if (!claimed) {
        // Un renouvellement concurrent a déjà consommé le token.
        await RefreshToken.updateMany({ familyId: stored.familyId, revokedAt: null }, { $set: { revokedAt: now } });
        throw new Error("REFRESH_TOKEN_REUSE");
    }
    try {
        await RefreshToken.create({
            user: user._id,
            tokenHash: nextHash,
            familyId: stored.familyId,
            expiresAt: stored.expiresAt,
            userAgent: metadata.userAgent || "",
            ipAddress: metadata.ipAddress || "",
        });
    }
    catch (error) {
        // Si la création échoue, on révoque la famille.
        await RefreshToken.updateMany({ familyId: stored.familyId, revokedAt: null }, { $set: { revokedAt: now } });
        throw error;
    }
    return {
        accessToken: generateAccessToken(user.id.toString()),
        refreshToken: nextToken,
        expiresAt: stored.expiresAt,
        user: {
            id: user.id.toString(),
            email: user.email,
        },
    };
};
export const logout = async (token) => {
    const stored = await RefreshToken.findOne({
        tokenHash: hashToken(token),
    });
    if (!stored)
        return;
    await RefreshToken.updateMany({ familyId: stored.familyId, revokedAt: null }, { $set: { revokedAt: new Date() } });
};
export const logoutAll = async (userId) => {
    await RefreshToken.updateMany({ user: userId, revokedAt: null }, { $set: { revokedAt: new Date() } });
};
export const getCurrentUser = async (userId) => {
    const user = await User.findOne({
        _id: userId,
        isActive: true,
    });
    if (!user) {
        throw new Error("USER_NOT_AVAILABLE");
    }
    return {
        id: user.id.toString(),
        email: user.email,
    };
};
export const verifyAccessToken = (token) => {
    return jwt.verify(token, getSecret(), {
        issuer: "maison-mehdoui-api",
        audience: "maison-mehdoui-dashboard",
    });
};
