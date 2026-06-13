import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    techStack: {
      type: [String],
      default: [],
    },
    projectUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

const certificationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    issuer: {
      type: String,
      trim: true,
      default: "",
    },
    issueDate: {
      type: Date,
      default: null,
    },
    credentialUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

const studentProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    rollNumber: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    branch: {
      type: String,
      trim: true,
      default: "",
    },
    department: {
      type: String,
      trim: true,
      default: "",
    },
    graduationYear: {
      type: Number,
      min: 2000,
      max: 2100,
      default: null,
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
      default: null,
    },
    skills: {
      type: [String],
      default: [],
    },
    resumeUrl: {
      type: String,
      default: "",
    },
    github: {
      type: String,
      trim: true,
      default: "",
    },
    linkedin: {
      type: String,
      trim: true,
      default: "",
    },
    backlogs: {
      type: Number,
      min: 0,
      default: 0,
    },
    points: {
      type: Number,
      min: 0,
      default: 0,
    },
    certifications: {
      type: [certificationSchema],
      default: [],
    },
    projects: {
      type: [projectSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

const StudentProfile = mongoose.model("StudentProfile", studentProfileSchema);

export default StudentProfile;
