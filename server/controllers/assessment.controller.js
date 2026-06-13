import mongoose from "mongoose";
import Assessment from "../models/Assessment.js";
import Batch from "../models/Batch.js";
import Question from "../models/Question.js";
import Result from "../models/Result.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { syncLeaderboardForStudent } from "../services/score.service.js";

const normalizeQuestions = (questions = []) =>
  Array.isArray(questions)
    ? questions
        .filter((question) => question?.questionText && question?.correctAnswer)
        .map((question) => ({
          questionText: String(question.questionText).trim(),
          options: Array.isArray(question.options)
            ? question.options.map((option) => String(option).trim()).filter(Boolean)
            : [],
          correctAnswer: String(question.correctAnswer).trim(),
          marks: Number(question.marks) || 1,
          difficulty: question.difficulty || "Medium",
        }))
    : [];

const ensureStudentAssessmentAccess = async (assessmentId, studentId) => {
  const batches = await Batch.find({ students: studentId }).select("_id");
  const allowedBatchIds = batches.map((batch) => String(batch._id));
  const assessment = await Assessment.findById(assessmentId);

  if (!assessment) {
    throw new ApiError(404, "Assessment not found");
  }

  const isUnlocked = assessment.unlockedFor.some((batchId) =>
    allowedBatchIds.includes(String(batchId)),
  );

  if (!isUnlocked) {
    throw new ApiError(403, "This assessment is not unlocked for the student");
  }

  return assessment;
};

export const listAssessments = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === "student") {
    const batches = await Batch.find({ students: req.user._id }).select("_id");
    const batchIds = batches.map((batch) => batch._id);
    filter.unlockedFor = { $in: batchIds };
  }

  const assessments = await Assessment.find(filter)
    .populate("createdBy", "name email role")
    .sort({ createdAt: -1 });

  res.status(200).json({ assessments });
});

export const createAssessment = asyncHandler(async (req, res) => {
  const { title, category, difficulty, duration, unlockedFor = [], instructions } =
    req.body;
  const questions = normalizeQuestions(req.body.questions);

  if (!title || !category || !duration || !questions.length) {
    throw new ApiError(400, "Assessment details and at least one question are required");
  }

  const invalidBatchIds = unlockedFor.filter((id) => !mongoose.Types.ObjectId.isValid(id));
  if (invalidBatchIds.length) {
    throw new ApiError(400, "One or more unlockedFor batch ids are invalid");
  }

  const computedTotalMarks = questions.reduce((sum, question) => sum + question.marks, 0);

  const assessment = await Assessment.create({
    title,
    category,
    difficulty,
    duration,
    totalMarks: computedTotalMarks,
    createdBy: req.user._id,
    unlockedFor,
    instructions,
  });

  await Question.insertMany(
    questions.map((question) => ({
      ...question,
      assessmentId: assessment._id,
    })),
  );

  const payload = await Assessment.findById(assessment._id).populate("createdBy", "name email role");
  res.status(201).json({ message: "Assessment created", assessment: payload });
});

export const getAssessmentDetails = asyncHandler(async (req, res) => {
  let assessment;

  if (req.user.role === "student") {
    assessment = await ensureStudentAssessmentAccess(req.params.id, req.user._id);
    await assessment.populate("createdBy", "name email role");
  } else {
    assessment = await Assessment.findById(req.params.id).populate("createdBy", "name email role");
  }

  if (!assessment) {
    throw new ApiError(404, "Assessment not found");
  }

  const questions = await Question.find({ assessmentId: assessment._id }).sort({ createdAt: 1 });
  const safeQuestions =
    req.user.role === "student"
      ? questions.map((question) => ({
          _id: question._id,
          assessmentId: question.assessmentId,
          questionText: question.questionText,
          options: question.options,
          marks: question.marks,
          difficulty: question.difficulty,
        }))
      : questions;

  res.status(200).json({ assessment, questions: safeQuestions });
});

export const attemptAssessment = asyncHandler(async (req, res) => {
  if (req.user.role !== "student") {
    throw new ApiError(403, "Only students can attempt assessments");
  }

  const assessment = await ensureStudentAssessmentAccess(req.params.id, req.user._id);

  const questions = await Question.find({ assessmentId: assessment._id }).sort({ createdAt: 1 });
  const answerMap = new Map(
    (Array.isArray(req.body.answers) ? req.body.answers : []).map((answer) => [
      String(answer.questionId),
      String(answer.selectedAnswer || ""),
    ]),
  );

  let score = 0;
  const evaluatedAnswers = questions.map((question) => {
    const selectedAnswer = answerMap.get(String(question._id)) || "";
    const isCorrect = selectedAnswer === question.correctAnswer;
    const marksAwarded = isCorrect ? question.marks : 0;
    score += marksAwarded;

    return {
      questionId: question._id,
      selectedAnswer,
      isCorrect,
      marksAwarded,
    };
  });

  const result = await Result.create({
    studentId: req.user._id,
    assessmentId: assessment._id,
    score,
    totalMarks: assessment.totalMarks,
    answers: evaluatedAnswers,
  });

  const peers = await Result.find({ assessmentId: assessment._id }).sort({ score: -1, attemptedAt: 1 });
  const rank = peers.findIndex((item) => String(item._id) === String(result._id)) + 1;
  result.rank = rank;
  await result.save();

  await syncLeaderboardForStudent(req.user._id);

  res.status(201).json({
    message: "Assessment submitted",
    result,
    summary: {
      score,
      totalMarks: assessment.totalMarks,
      percentage: Math.round((score / assessment.totalMarks) * 100),
      rank,
    },
  });
});

export const getAssessmentResults = asyncHandler(async (req, res) => {
  const results = await Result.find({ assessmentId: req.params.id })
    .populate("studentId", "name email")
    .sort({ score: -1, attemptedAt: 1 });

  res.status(200).json({ results });
});
