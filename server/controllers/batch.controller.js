import mongoose from "mongoose";
import Batch from "../models/Batch.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const populateBatch = [
  { path: "trainerId", select: "name email role" },
  { path: "tpoId", select: "name email role" },
  { path: "students", select: "name email role" },
];

const ensureBatchAccess = (batch, user) => {
  if (user.role === "admin") {
    return;
  }

  if (user.role === "tpo" && String(batch.tpoId?._id || batch.tpoId) !== String(user._id)) {
    throw new ApiError(403, "You do not have access to this batch");
  }

  if (user.role === "trainer" && String(batch.trainerId?._id || batch.trainerId) !== String(user._id)) {
    throw new ApiError(403, "You do not have access to this batch");
  }

  if (
    user.role === "student" &&
    !batch.students.some((student) => String(student._id || student) === String(user._id))
  ) {
    throw new ApiError(403, "You do not have access to this batch");
  }
};

export const listBatches = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === "tpo") {
    filter.tpoId = req.user._id;
  }

  if (req.user.role === "trainer") {
    filter.trainerId = req.user._id;
  }

  if (req.user.role === "student") {
    filter.students = req.user._id;
  }

  const batches = await Batch.find(filter).populate(populateBatch).sort({ createdAt: -1 });
  res.status(200).json({ batches });
});

export const createBatch = asyncHandler(async (req, res) => {
  const { name, track, trainerId, studentIds = [], department, description } = req.body;

  if (!name || !trainerId) {
    throw new ApiError(400, "Batch name and trainerId are required");
  }

  if (!mongoose.Types.ObjectId.isValid(trainerId)) {
    throw new ApiError(400, "Invalid trainerId");
  }

  const trainer = await User.findOne({ _id: trainerId, role: "trainer" });
  if (!trainer) {
    throw new ApiError(404, "Trainer not found");
  }

  const batch = await Batch.create({
    name,
    track,
    trainerId,
    tpoId: req.user._id,
    students: studentIds.filter(Boolean),
    department,
    description,
  });

  const populated = await Batch.findById(batch._id).populate(populateBatch);
  res.status(201).json({ message: "Batch created", batch: populated });
});

export const getBatchDetails = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id).populate(populateBatch);

  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }

  ensureBatchAccess(batch, req.user);

  res.status(200).json({ batch });
});

export const addStudentToBatch = asyncHandler(async (req, res) => {
  const { studentId } = req.body;

  if (!studentId || !mongoose.Types.ObjectId.isValid(studentId)) {
    throw new ApiError(400, "Valid studentId is required");
  }

  const student = await User.findOne({ _id: studentId, role: "student" });
  if (!student) {
    throw new ApiError(404, "Student not found");
  }

  const batch = await Batch.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { students: studentId } },
    { new: true },
  ).populate(populateBatch);

  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }

  ensureBatchAccess(batch, req.user);

  res.status(200).json({ message: "Student added to batch", batch });
});

export const removeStudentFromBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.findByIdAndUpdate(
    req.params.id,
    { $pull: { students: req.params.sid } },
    { new: true },
  ).populate(populateBatch);

  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }

  ensureBatchAccess(batch, req.user);

  res.status(200).json({ message: "Student removed from batch", batch });
});
