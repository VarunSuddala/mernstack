import { Router } from "express";
import {
  getOwnProfile,
  updateStudentLinks,
  updateStudentProfile,
  uploadResume,
} from "../controllers/profile.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import { uploadLimiter } from "../middleware/rateLimit.middleware.js";
import upload from "../middleware/upload.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/me", getOwnProfile);
router.put(
  "/student",
  validateBody({
    rollNumber: { required: false, type: "string", minLength: 2 },
    branch: { required: false, type: "string", minLength: 2 },
    department: { required: false, type: "string", minLength: 2 },
    graduationYear: { required: false, type: "number", min: 2000, max: 2100 },
    cgpa: { required: false, type: "number", min: 0, max: 10 },
    backlogs: { required: false, type: "number", min: 0, max: 100 },
  }),
  updateStudentProfile,
);
router.post("/student/resume", uploadLimiter, upload.single("resume"), uploadResume);
router.put(
  "/student/links",
  validateBody({
    github: { required: false, type: "url" },
    linkedin: { required: false, type: "url" },
  }),
  updateStudentLinks,
);

export default router;
