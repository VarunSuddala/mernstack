import mongoose from "mongoose";

export const ASSESSMENT_CATEGORIES = ["DSA", "Aptitude", "Technical", "FullStack"];
export const DIFFICULTY_LEVELS = ["Easy", "Medium", "Hard"];

const assessmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ASSESSMENT_CATEGORIES,
      required: true,
    },
    difficulty: {
      type: String,
      enum: DIFFICULTY_LEVELS,
      default: "Medium",
    },
    duration: {
      type: Number,
      required: true,
      min: 1,
    },
    totalMarks: {
      type: Number,
      required: true,
      min: 1,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    unlockedFor: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Batch",
      default: [],
    },
    instructions: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

const Assessment = mongoose.model("Assessment", assessmentSchema);

export default Assessment;
