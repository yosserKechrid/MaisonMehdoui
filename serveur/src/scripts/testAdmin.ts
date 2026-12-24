import "dotenv/config";
import mongoose from "mongoose";
import argon2 from "argon2";
import connectDB from "../config/database";
import User from "../models/User";

const main = async () => {
  await connectDB();

  const email = "maisonmehdoui@maisonmehdoui.tn";

  const user = await User.findOne({ email }).select("+passwordHash");

  console.log("Utilisateur trouvé :", Boolean(user));

  if (!user) return;

  console.log("Compte actif :", user.isActive);
  console.log("Hash présent :", Boolean(user.passwordHash));

  const password = await import("node:readline/promises");
  const rl = password.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const enteredPassword = await rl.question("Mot de passe à tester : ");
    const valid = await argon2.verify(user.passwordHash, enteredPassword);

    console.log("Mot de passe valide :", valid);
  } finally {
    rl.close();
  }
};

main()
  .catch(console.error)
  .finally(async () => {
    await mongoose.disconnect();
  });