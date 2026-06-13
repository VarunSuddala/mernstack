import { Router } from "express";
import {
  forgotPassword,
  getMe,
  login,
  logout,
  refresh,
  register,
  resetPassword,
  roleProbe,
} from "../controllers/auth.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import { authLimiter, forgotPasswordLimiter } from "../middleware/rateLimit.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import allowRoles from "../middleware/rbac.middleware.js";
import { USER_ROLES } from "../models/User.js";

const router = Router();

router.post(
  "/register",
  authLimiter,
  validateBody({
    name: { required: true, type: "string", minLength: 2 },
    email: { required: true, type: "email" },
    password: { required: true, type: "string", minLength: 8 },
    role: { required: false, type: "string", enum: USER_ROLES },
  }),
  register,
);
router.post(
  "/login",
  authLimiter,
  validateBody({
    email: { required: true, type: "email" },
    password: { required: true, type: "string", minLength: 8 },
  }),
  login,
);
router.post(
  "/refresh",
  authLimiter,
  validateBody({
    refreshToken: { required: false, type: "string", minLength: 20 },
  }),
  refresh,
);
router.post("/logout", authLimiter, logout);
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validateBody({
    email: { required: true, type: "email" },
  }),
  forgotPassword,
);
router.post(
  "/reset-password",
  authLimiter,
  validateBody({
    token: { required: true, type: "string", minLength: 20 },
    password: { required: true, type: "string", minLength: 8 },
  }),
  resetPassword,
);
router.get("/me", authMiddleware, getMe);
router.get("/probe/:role", authMiddleware, (req, res, next) => {
  const middleware = allowRoles(req.params.role);
  middleware(req, res, next);
}, roleProbe);

export default router;
