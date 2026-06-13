import Batch from "../models/Batch.js";
import TrainingProgress from "../models/TrainingProgress.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { syncLeaderboardForBatch } from "../services/score.service.js";
import { getTopicsForTrack } from "../services/trainingCatalog.service.js";

const ensureBatchVisibility = (batch, user) => {
  if (user.role === "admin") return;

  if (user.role === "trainer" && String(batch.trainerId) !== String(user._id)) {
    throw new ApiError(403, "You are not assigned to this batch");
  }

  if (user.role === "tpo" && String(batch.tpoId) !== String(user._id)) {
    throw new ApiError(403, "You do not have access to this batch");
  }

  if (
    user.role === "student" &&
    !batch.students.some((studentId) => String(studentId) === String(user._id))
  ) {
    throw new ApiError(403, "You do not have access to this batch");
  }
};

const ensureTrainerAccess = (batch, user) => {
  ensureBatchVisibility(batch, user);
  if (!["trainer", "admin"].includes(user.role)) {
    throw new ApiError(403, "Only trainers can update training progress");
  }
};

export const getBatchTraining = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.batchId);
  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }

  ensureBatchVisibility(batch, req.user);

  const topics = getTopicsForTrack(batch.track);
  const completed = await TrainingProgress.find({ batchId: batch._id }).sort({ completedAt: 1 });
  const completedTopics = completed.map((item) => item.topic);
  const completionMap = new Map(completed.map((item) => [item.topic, item]));

  const topicStatus = topics.map((topic) => ({
    id: completionMap.get(topic)?._id || null,
    topic,
    status: completedTopics.includes(topic) ? "completed" : "pending",
    completedAt: completionMap.get(topic)?.completedAt || null,
    markedBy: completionMap.get(topic)?.markedBy || null,
  }));

  const progressPercentage = topics.length
    ? Math.round((completedTopics.length / topics.length) * 100)
    : 0;

  res.status(200).json({
    batch: {
      id: batch._id,
      name: batch.name,
      track: batch.track,
    },
    topicStatus,
    progressPercentage,
  });
});

export const markTopicCompleted = asyncHandler(async (req, res) => {
  const { topic } = req.body;
  const batch = await Batch.findById(req.params.batchId);

  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }

  ensureTrainerAccess(batch, req.user);

  if (!topic || !getTopicsForTrack(batch.track).includes(topic)) {
    throw new ApiError(400, "Topic is not valid for this batch track");
  }

  const progress = await TrainingProgress.findOneAndUpdate(
    { batchId: batch._id, topic },
    {
      $setOnInsert: {
        batchId: batch._id,
        topic,
        completedAt: new Date(),
        markedBy: req.user._id,
      },
    },
    { upsert: true, new: true },
  );

  await syncLeaderboardForBatch(batch._id);
  res.status(201).json({ message: "Topic marked completed", progress });
});

export const unmarkTopicCompleted = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.batchId);

  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }

  ensureTrainerAccess(batch, req.user);

  const deleted = await TrainingProgress.findOneAndDelete({
    _id: req.params.tid,
    batchId: batch._id,
  });

  if (!deleted) {
    throw new ApiError(404, "Training progress item not found");
  }

  await syncLeaderboardForBatch(batch._id);
  res.status(200).json({ message: "Topic unmarked" });
});
