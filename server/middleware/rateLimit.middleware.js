import rateLimit from "express-rate-limit";

const buildLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message,
    },
  });

export const authLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many authentication requests, please try again later",
});

export const forgotPasswordLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many password reset requests, please try again later",
});

export const apiLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: "Too many API requests, please slow down",
});

export const uploadLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many upload requests, please try again later",
});
