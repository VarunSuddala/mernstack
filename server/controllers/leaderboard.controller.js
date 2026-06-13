import Batch from "../models/Batch.js";
import Leaderboard from "../models/Leaderboard.js";
import StudentProfile from "../models/StudentProfile.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { syncLeaderboardForBatch, syncLeaderboardForStudent } from "../services/score.service.js";

const buildRows = async (studentIds) => {
  const rows = await Leaderboard.find({ studentId: { $in: studentIds } })
    .populate("studentId", "name email")
    .sort({ readinessScore: -1, points: -1, updatedAt: 1 });

  return rows.map((row, index) => ({
    rank: index + 1,
    studentId: row.studentId?._id,
    name: row.studentId?.name || "Unknown",
    email: row.studentId?.email || "",
    points: row.points,
    readinessScore: row.readinessScore,
    updatedAt: row.updatedAt,
  }));
};

export const getCollegeLeaderboard = asyncHandler(async (_req, res) => {
  const allProfiles = await StudentProfile.find().select("userId");
  await Promise.all(allProfiles.map((profile) => syncLeaderboardForStudent(profile.userId)));
  const data = await buildRows(allProfiles.map((profile) => profile.userId));
  res.status(200).json({ leaderboard: data });
});

export const getDepartmentLeaderboard = asyncHandler(async (req, res) => {
  const targetDepartment =
    req.query.department ||
    (await StudentProfile.findOne({ userId: req.user._id }).select("department"))?.department;

  if (!targetDepartment) {
    throw new ApiError(400, "Department is required");
  }

  const profiles = await StudentProfile.find({ department: targetDepartment }).select("userId department");
  await Promise.all(profiles.map((profile) => syncLeaderboardForStudent(profile.userId)));
  const data = await buildRows(profiles.map((profile) => profile.userId));
  res.status(200).json({ department: targetDepartment, leaderboard: data });
});

export const getBatchLeaderboard = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id).select("students name");
  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }

  await syncLeaderboardForBatch(batch._id);
  const data = await buildRows(batch.students);
  res.status(200).json({ batch: batch.name, leaderboard: data });
});
