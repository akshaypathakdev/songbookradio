import { loginAdmin } from "../services/auth.service.js";

const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { token, admin } = await loginAdmin(email, password);

    res.cookie("adminToken", token, {
      ...cookieOptions,
      maxAge: COOKIE_MAX_AGE,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      admin: {
        id: admin._id,
        email: admin.email,
      },
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.statusCode === 401) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

export const logout = (req, res) => {
  res.clearCookie("adminToken", cookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logout successful.",
  });
};

export const getCurrentAdmin = (req, res) => {
  return res.status(200).json({
    success: true,
    admin: {
      id: req.admin.id,
      email: req.admin.email,
    },
  });
};
