import { sendPasswordResetEmail } from "../services/email.service.js";
import StudentProfile from "../models/StudentProfile.js";
import User, { USER_ROLES } from "../models/User.js";
import {
  buildPasswordResetToken,
  generateAccessToken,
  generateRefreshToken,
  hashPasswordResetToken,
  verifyRefreshToken,
} from "../services/token.service.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

const issueAuthResponse = async (user, res) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = refreshToken;
  await user.save();

  res.status(200).json({
    message: "Authentication successful",
    user: sanitizeUser(user),
    tokens: {
      accessToken,
      refreshToken,
    },
  });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const requestedRole = role || "student";
  const publicRoles = ["student", "recruiter"];

  if (!name || !email || !password) {
    throw new ApiError(400, "Name, email, and password are required");
  }

  if (!USER_ROLES.includes(requestedRole)) {
    throw new ApiError(400, "Invalid user role");
  }

  if (!publicRoles.includes(requestedRole)) {
    throw new ApiError(403, "Public registration is only available for student and recruiter roles");
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, "User already exists with this email");
  }

  const user = await User.create({
    name,
    email,
    password,
    role: requestedRole,
  });

  if (user.role === "student") {
    await StudentProfile.create({ userId: user._id });
  }

  await issueAuthResponse(user, res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid credentials");
  }

  await issueAuthResponse(user, res);
});

export const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.body.refreshToken || req.cookies.refreshToken;

  if (!incomingToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  const payload = verifyRefreshToken(incomingToken);
  const user = await User.findById(payload.sub);

  if (!user || user.refreshToken !== incomingToken) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const accessToken = generateAccessToken(user);

  res.status(200).json({
    message: "Access token refreshed",
    tokens: {
      accessToken,
      refreshToken: incomingToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.body.refreshToken || req.cookies.refreshToken;

  if (incomingToken) {
    const payload = verifyRefreshToken(incomingToken);
    await User.findByIdAndUpdate(payload.sub, { refreshToken: null });
  }

  res.status(200).json({ message: "Logged out successfully" });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    res.status(200).json({ message: "If the account exists, a reset token has been issued" });
    return;
  }

  const resetToken = buildPasswordResetToken(user._id);
  user.passwordResetToken = resetToken.hashedToken;
  user.passwordResetExpiresAt = resetToken.expiresAt;
  await user.save();

  await sendPasswordResetEmail({
    email: user.email,
    name: user.name,
    rawToken: resetToken.rawToken,
  });

  res.status(200).json({
    message: "If the account exists, a reset email has been sent",
    ...(process.env.NODE_ENV !== "production" && {
      devResetToken: resetToken.rawToken,
    }),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;

  if (!token || !password) {
    throw new ApiError(400, "Token and new password are required");
  }

  const hashedToken = hashPasswordResetToken(token);
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpiresAt: { $gt: new Date() },
  });

  if (!user) {
    throw new ApiError(400, "Reset token is invalid or expired");
  }

  user.password = password;
  user.passwordResetToken = null;
  user.passwordResetExpiresAt = null;
  user.refreshToken = null;
  await user.save();

  res.status(200).json({ message: "Password reset successful" });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    user: sanitizeUser(req.user),
  });
});

export const roleProbe = asyncHandler(async (req, res) => {
  res.status(200).json({
    message: `Role access granted for ${req.user.role}`,
  });
});
