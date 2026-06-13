import { Router } from "express";
import {
  getAssessmentParticipation,
  getDepartmentComparison,
  getOverview,
  getReadinessDistribution,
} from "../controllers/dashboard.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import allowRoles from "../middleware/rbac.middleware.js";

const router = Router();

router.use(authMiddleware);
router.use(allowRoles("admin", "tpo"));

router.get("/tpo/overview", getOverview);
router.get("/tpo/readiness", getReadinessDistribution);
router.get("/tpo/assessments", getAssessmentParticipation);
router.get("/tpo/departments", getDepartmentComparison);

export default router;
