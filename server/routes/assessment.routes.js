import { Router } from "express";
import {
  attemptAssessment,
  createAssessment,
  getAssessmentDetails,
  getAssessmentResults,
  listAssessments,
} from "../controllers/assessment.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import allowRoles from "../middleware/rbac.middleware.js";
import { ASSESSMENT_CATEGORIES, DIFFICULTY_LEVELS } from "../models/Assessment.js";
import { validateBody } from "../middleware/validate.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/", allowRoles("admin", "tpo", "trainer", "student", "recruiter"), listAssessments);
router.post(
  "/",
  allowRoles("admin"),
  validateBody({
    title: { required: true, type: "string", minLength: 4 },
    category: { required: true, type: "string", enum: ASSESSMENT_CATEGORIES },
    difficulty: { required: false, type: "string", enum: DIFFICULTY_LEVELS },
    duration: { required: true, type: "number", min: 1, max: 300 },
  }),
  createAssessment,
);
router.get("/:id", allowRoles("admin", "tpo", "trainer", "student", "recruiter"), getAssessmentDetails);
router.post("/:id/attempt", allowRoles("student"), validateBody({ answers: { required: true, type: "array" } }), attemptAssessment);
router.get("/:id/results", allowRoles("admin", "tpo"), getAssessmentResults);

export default router;
