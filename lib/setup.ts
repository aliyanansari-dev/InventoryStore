import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectToDatabase from "./db";
import User from "@/models/User";

export type SetupState = "available" | "complete" | "unavailable";

export async function getSetupState(): Promise<SetupState> {
  const connection = await connectToDatabase();
  if (!connection || mongoose.connection.readyState !== 1) {
    return "unavailable";
  }
  const userCount = await User.countDocuments();
  return userCount === 0 ? "available" : "complete";
}

export async function createFirstAdmin(input: {
  name: string;
  email: string;
  password: string;
}): Promise<
  | { ok: true }
  | { ok: false; status: number; error: string }
> {
  const name = input.name.trim();
  const email = input.email.toLowerCase().trim();
  const password = input.password;

  if (!name) return { ok: false, status: 400, error: "Name is required." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, status: 400, error: "Please enter a valid email address." };
  }
  if (password.length < 12) {
    return { ok: false, status: 400, error: "Password must be at least 12 characters." };
  }

  const connection = await connectToDatabase();
  if (!connection || mongoose.connection.readyState !== 1) {
    return { ok: false, status: 503, error: "Database unavailable. Please try again later." };
  }

  if ((await User.countDocuments()) > 0) {
    return { ok: false, status: 403, error: "Setup is already complete." };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Re-check immediately before creating to narrow the first-run race.
  // The unique email index is the final guard for duplicate submissions.
  if ((await User.countDocuments()) > 0) {
    return { ok: false, status: 403, error: "Setup is already complete." };
  }

  try {
    await User.create({ name, email, passwordHash, role: "admin" });
  } catch (error: any) {
    if (error?.code === 11000) {
      return { ok: false, status: 403, error: "Setup is already complete." };
    }
    throw error;
  }

  return { ok: true };
}
