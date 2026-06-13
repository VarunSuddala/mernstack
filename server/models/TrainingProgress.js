import mongoose from "mongoose";

const trainingProgressSchema = new mongoose.Schema(
  {
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

trainingProgressSchema.index({ batchId: 1, topic: 1 }, { unique: true });

const TrainingProgress = mongoose.model("TrainingProgress", trainingProgressSchema);

export default TrainingProgress;
