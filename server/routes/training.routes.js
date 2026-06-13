import { Router } from "express";
import {
  getBatchTraining,
  markTopicCompleted,
  unmarkTopicCompleted,
} from "../controllers/training.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import allowRoles from "../middleware/rbac.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/:batchId", allowRoles("admin", "tpo", "trainer", "student"), getBatchTraining);
router.post(
  "/:batchId/topics",
  allowRoles("admin", "trainer"),
  validateBody({
    topic: { required: true, type: "string", minLength: 2 },
  }),
  markTopicCompleted,
);
router.delete("/:batchId/topics/:tid", allowRoles("admin", "trainer"), unmarkTopicCompleted);

export default router;
