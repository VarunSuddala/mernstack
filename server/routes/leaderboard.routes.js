import { Router } from "express";
import {
  getBatchLeaderboard,
  getCollegeLeaderboard,
  getDepartmentLeaderboard,
} from "../controllers/leaderboard.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import allowRoles from "../middleware/rbac.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/college", allowRoles("admin", "tpo", "trainer", "student", "recruiter"), getCollegeLeaderboard);
router.get(
  "/department",
  allowRoles("admin", "tpo", "trainer", "student", "recruiter"),
  getDepartmentLeaderboard,
);
router.get("/batch/:id", allowRoles("admin", "tpo", "trainer", "student", "recruiter"), getBatchLeaderboard);

export default router;
