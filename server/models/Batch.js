import mongoose from "mongoose";

export const TRAINING_TRACKS = ["DSA", "Aptitude", "Technical", "FullStack"];

const batchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    track: {
      type: String,
      enum: TRAINING_TRACKS,
      default: "DSA",
    },
    trainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tpoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    students: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
    department: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

const Batch = mongoose.model("Batch", batchSchema);

export default Batch;
