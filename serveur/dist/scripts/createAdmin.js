import "dotenv/config";
import mongoose from "mongoose";
import argon2 from "argon2";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import connectDB from "../config/database";
import User from "../models/User";
const main = async () => {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!email) {
        throw new Error("ADMIN_EMAIL is missing from .env");
    }
    const rl = readline.createInterface({ input, output });
    try {
        await connectDB();
        const existingAdmin = await User.findOne({});
        if (existingAdmin) {
            throw new Error("An administrator already exists. No second account was created.");
        }
        const password = await rl.question("Enter the administrator password: ");
        const confirmation = await rl.question("Confirm the password: ");
        if (password !== confirmation) {
            throw new Error("Passwords do not match.");
        }
        if (password.length < 12 || password.length > 128) {
            throw new Error("Password must contain between 12 and 128 characters.");
        }
        const passwordHash = await argon2.hash(password, {
            type: argon2.argon2id,
            memoryCost: 19456,
            timeCost: 2,
            parallelism: 1,
        });
        await User.create({
            email,
            passwordHash,
            isActive: true,
        });
        console.log("Administrator created successfully.");
    }
    finally {
        rl.close();
        await mongoose.disconnect();
    }
};
main().catch((error) => {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
});
