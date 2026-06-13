import Assessment from "../models/Assessment.js";
import Batch from "../models/Batch.js";
import Leaderboard from "../models/Leaderboard.js";
import Result from "../models/Result.js";
import StudentProfile from "../models/StudentProfile.js";
import asyncHandler from "../utils/asyncHandler.js";

const getScopedStudentIds = async (user) => {
  if (user.role === "admin") {
    const profiles = await StudentProfile.find().select("userId");
    return profiles.map((profile) => profile.userId);
  }

  const batches = await Batch.find({ tpoId: user._id }).select("students");
  const idMap = new Map();
  batches.forEach((batch) => {
    batch.students.forEach((studentId) => {
      idMap.set(String(studentId), studentId);
    });
  });
  return [...idMap.values()];
};

export const getOverview = asyncHandler(async (req, res) => {
  const batchFilter = req.user.role === "tpo" ? { tpoId: req.user._id } : {};
  const batches = await Batch.find(batchFilter).select("_id students department");
  const studentIds = await getScopedStudentIds(req.user);

  const [students, activeResults, assessments, readiness] = await Promise.all([
    StudentProfile.countDocuments({ userId: { $in: studentIds } }),
    Result.distinct("studentId", { studentId: { $in: studentIds } }),
    req.user.role === "admin"
      ? Assessment.countDocuments()
      : Assessment.countDocuments({
          unlockedFor: {
            $in: batches.map((batch) => batch._id),
          },
        }),
    Leaderboard.aggregate([
      { $match: { studentId: { $in: studentIds } } },
      { $group: { _id: null, avgReadiness: { $avg: "$readinessScore" }, avgPoints: { $avg: "$points" } } },
    ]),
  ]);

  res.status(200).json({
    totalStudents: students,
    activeStudents: activeResults.length,
    totalBatches: batches.length,
    totalAssessments: assessments,
    averageReadiness: Math.round(readiness[0]?.avgReadiness || 0),
    averagePoints: Math.round(readiness[0]?.avgPoints || 0),
  });
});

export const getReadinessDistribution = asyncHandler(async (req, res) => {
  const studentIds = await getScopedStudentIds(req.user);

  const rows = await Leaderboard.find({ studentId: { $in: studentIds } }).select("readinessScore");
  const buckets = {
    "0-39": 0,
    "40-59": 0,
    "60-79": 0,
    "80-100": 0,
  };

  rows.forEach((row) => {
    if (row.readinessScore < 40) buckets["0-39"] += 1;
    else if (row.readinessScore < 60) buckets["40-59"] += 1;
    else if (row.readinessScore < 80) buckets["60-79"] += 1;
    else buckets["80-100"] += 1;
  });

  res.status(200).json({ distribution: buckets });
});

export const getAssessmentParticipation = asyncHandler(async (req, res) => {
  const studentIds = await getScopedStudentIds(req.user);
  const batchIds =
    req.user.role === "admin"
      ? []
      : (await Batch.find({ tpoId: req.user._id }).select("_id")).map((batch) => batch._id);
  const assessments = await Assessment.find(
    req.user.role === "admin" ? {} : { unlockedFor: { $in: batchIds } },
  ).select("title totalMarks category");
  const rows = await Promise.all(
    assessments.map(async (assessment) => {
      const stats = await Result.aggregate([
        { $match: { assessmentId: assessment._id, studentId: { $in: studentIds } } },
        {
          $group: {
            _id: null,
            attempts: { $sum: 1 },
            averageScore: { $avg: "$score" },
          },
        },
      ]);

      return {
        id: assessment._id,
        title: assessment.title,
        category: assessment.category,
        attempts: stats[0]?.attempts || 0,
        averageScore: Math.round(stats[0]?.averageScore || 0),
        totalMarks: assessment.totalMarks,
      };
    }),
  );

  res.status(200).json({ assessments: rows });
});

export const getDepartmentComparison = asyncHandler(async (req, res) => {
  const studentIds = await getScopedStudentIds(req.user);
  const profiles = await StudentProfile.find({ userId: { $in: studentIds } }).select("department userId");
  const groups = new Map();

  for (const profile of profiles) {
    const department = profile.department || "Unassigned";
    if (!groups.has(department)) {
      groups.set(department, []);
    }
    groups.get(department).push(profile.userId);
  }

  const rows = await Promise.all(
    [...groups.entries()].map(async ([department, userIds]) => {
      const stats = await Leaderboard.aggregate([
        { $match: { studentId: { $in: userIds } } },
        {
          $group: {
            _id: null,
            averageReadiness: { $avg: "$readinessScore" },
            averagePoints: { $avg: "$points" },
          },
        },
      ]);

      return {
        department,
        studentCount: userIds.length,
        averageReadiness: Math.round(stats[0]?.averageReadiness || 0),
        averagePoints: Math.round(stats[0]?.averagePoints || 0),
      };
    }),
  );

  res.status(200).json({
    departments: rows.sort((a, b) => b.averageReadiness - a.averageReadiness),
  });
});
