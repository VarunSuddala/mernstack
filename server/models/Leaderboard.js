import mongoose from "mongoose";

const leaderboardSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    points: {
      type: Number,
      default: 0,
      min: 0,
    },
    readinessScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    batchRank: {
      type: Number,
      default: null,
    },
    departmentRank: {
      type: Number,
      default: null,
    },
    collegeRank: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true },
);

const Leaderboard = mongoose.model("Leaderboard", leaderboardSchema);

export default Leaderboard;
