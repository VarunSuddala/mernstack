import { Router } from "express";
import {
  addStudentToBatch,
  createBatch,
  getBatchDetails,
  listBatches,
  removeStudentFromBatch,
} from "../controllers/batch.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import allowRoles from "../middleware/rbac.middleware.js";
import { TRAINING_TRACKS } from "../models/Batch.js";
import { validateBody } from "../middleware/validate.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/", allowRoles("admin", "tpo", "trainer", "student"), listBatches);
router.post(
  "/",
  allowRoles("admin", "tpo"),
  validateBody({
    name: { required: true, type: "string", minLength: 2 },
    track: { required: false, type: "string", enum: TRAINING_TRACKS },
    trainerId: { required: true, type: "objectId" },
    department: { required: false, type: "string", minLength: 2 },
    description: { required: false, type: "string", minLength: 4 },
  }),
  createBatch,
);
router.get("/:id", allowRoles("admin", "tpo", "trainer", "student"), getBatchDetails);
router.post(
  "/:id/students",
  allowRoles("admin", "tpo"),
  validateBody({
    studentId: { required: true, type: "objectId" },
  }),
  addStudentToBatch,
);
router.delete("/:id/students/:sid", allowRoles("admin", "tpo"), removeStudentFromBatch);

export default router;
