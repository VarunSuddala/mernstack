import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
    selectedAnswer: {
      type: String,
      trim: true,
      default: "",
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
    marksAwarded: {
      type: Number,
      default: 0,
    },
  },
  { _id: false },
);

const resultSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    totalMarks: {
      type: Number,
      required: true,
      min: 1,
    },
    rank: {
      type: Number,
      default: null,
    },
    attemptedAt: {
      type: Date,
      default: Date.now,
    },
    answers: {
      type: [answerSchema],
      default: [],
    },
  },
  { timestamps: true },
);

resultSchema.index({ studentId: 1, assessmentId: 1, attemptedAt: -1 });

const Result = mongoose.model("Result", resultSchema);

export default Result;
