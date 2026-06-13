import Batch from "../models/Batch.js";
import Leaderboard from "../models/Leaderboard.js";
import Result from "../models/Result.js";
import StudentProfile from "../models/StudentProfile.js";
import TrainingProgress from "../models/TrainingProgress.js";
import { getTopicsForTrack } from "./trainingCatalog.service.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const calculateProfileCompletion = (profile) => {
  if (!profile) {
    return 0;
  }

  const checkpoints = [
    profile.rollNumber,
    profile.branch,
    profile.department,
    profile.graduationYear,
    profile.cgpa,
    profile.resumeUrl,
    profile.github,
    profile.linkedin,
    profile.skills?.length,
    profile.projects?.length,
    profile.certifications?.length,
  ];
  const completed = checkpoints.filter(Boolean).length;
  return Math.round((completed / checkpoints.length) * 100);
};

export const calculateAssessmentAverage = async (studentId) => {
  const stats = await Result.aggregate([
    { $match: { studentId } },
    {
      $group: {
        _id: null,
        average: {
          $avg: {
            $multiply: [{ $divide: ["$score", "$totalMarks"] }, 100],
          },
        },
        attempts: { $sum: 1 },
      },
    },
  ]);

  return {
    average: Math.round(stats[0]?.average || 0),
    attempts: stats[0]?.attempts || 0,
  };
};

export const calculateTrainingCompletion = async (studentId) => {
  const batches = await Batch.find({ students: studentId }).select("track");

  if (!batches.length) {
    return 0;
  }

  let completedTopics = 0;
  let totalTopics = 0;

  for (const batch of batches) {
    const catalog = getTopicsForTrack(batch.track);
    totalTopics += catalog.length;
    completedTopics += await TrainingProgress.countDocuments({ batchId: batch._id });
  }

  if (!totalTopics) {
    return 0;
  }

  return Math.round((completedTopics / totalTopics) * 100);
};

export const calculateReadinessScore = async (studentId) => {
  const profile = await StudentProfile.findOne({ userId: studentId });
  const profileCompletion = calculateProfileCompletion(profile);
  const { average: assessmentAverage, attempts } = await calculateAssessmentAverage(studentId);
  const trainingCompletion = await calculateTrainingCompletion(studentId);

  const readinessScore = Math.round(
    profileCompletion * 0.2 + assessmentAverage * 0.55 + trainingCompletion * 0.25,
  );

  const points = clamp(
    Math.round(profileCompletion + trainingCompletion + assessmentAverage + attempts * 10),
    0,
    500,
  );

  return {
    points,
    readinessScore: clamp(readinessScore, 0, 100),
    profileCompletion,
    assessmentAverage,
    trainingCompletion,
    attempts,
  };
};

export const syncLeaderboardForStudent = async (studentId) => {
  const scores = await calculateReadinessScore(studentId);

  const record = await Leaderboard.findOneAndUpdate(
    { studentId },
    {
      $set: {
        points: scores.points,
        readinessScore: scores.readinessScore,
      },
    },
    { upsert: true, new: true },
  );

  return { record, scores };
};

export const syncLeaderboardForBatch = async (batchId) => {
  const batch = await Batch.findById(batchId).select("students");
  if (!batch) {
    return;
  }

  await Promise.all(batch.students.map((studentId) => syncLeaderboardForStudent(studentId)));
};
