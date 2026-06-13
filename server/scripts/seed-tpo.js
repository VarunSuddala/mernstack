import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

const seedTpo = async () => {
  const name = process.env.TPO_SEED_NAME || "TPO Admin";
  const email = (process.env.TPO_SEED_EMAIL || "tpo@talentbridge.local").toLowerCase();
  const password = process.env.TPO_SEED_PASSWORD || "Tpo@12345";

  if (password.length < 8) {
    throw new Error("TPO_SEED_PASSWORD must be at least 8 characters long");
  }

  await connectDB();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    existingUser.name = name;
    existingUser.role = "tpo";
    existingUser.password = password;
    await existingUser.save();

    console.log(`Updated TPO user: ${email}`);
  } else {
    await User.create({
      name,
      email,
      password,
      role: "tpo",
    });

    console.log(`Created TPO user: ${email}`);
  }

  await mongoose.disconnect();
};

seedTpo().catch(async (error) => {
  console.error("Failed to seed TPO user", error);

  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});