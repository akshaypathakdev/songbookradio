import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { findAdminByEmail } from "../repositories/auth.repository.js";

const JWT_EXPIRES_IN = "1d";

export const loginAdmin = async (email, password) => {
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    const error = new Error("Email and password are required.");
    error.statusCode = 400;
    throw error;
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  const admin = await findAdminByEmail(email.trim().toLowerCase());

  if (
    !admin ||
    !admin.passwordHash ||
    !(await bcrypt.compare(password, admin.passwordHash))
  ) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign(
    {
      id: admin._id.toString(),
      email: admin.email,
      role: admin.role,
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: JWT_EXPIRES_IN,
    },
  );

  return {
    token,
    admin,
  };
};
