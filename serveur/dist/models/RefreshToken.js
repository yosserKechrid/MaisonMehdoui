import mongoose, { Schema, Document, Types } from "mongoose";
const refreshTokenSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    tokenHash: {
        type: String,
        required: true,
        unique: true,
    },
    familyId: {
        type: String,
        required: true,
        index: true,
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 },
    },
    revokedAt: {
        type: Date,
        default: null,
    },
    replacedByTokenHash: {
        type: String,
        default: null,
    },
    userAgent: String,
    ipAddress: String,
}, {
    timestamps: { createdAt: true, updatedAt: false },
});
const RefreshToken = mongoose.models.RefreshToken ||
    mongoose.model("RefreshToken", refreshTokenSchema);
export default RefreshToken;
