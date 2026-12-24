import mongoose, { Schema, Document } from "mongoose";
const userSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        immutable: true,
    },
    passwordHash: {
        type: String,
        required: true,
        select: false,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, { timestamps: true });
const User = mongoose.models.User ||
    mongoose.model("User", userSchema);
export default User;
