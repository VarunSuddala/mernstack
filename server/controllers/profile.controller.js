import StudentProfile from "../models/StudentProfile.js";
import { syncLeaderboardForStudent } from "../services/score.service.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const toStringArray = (input) => {
  if (!input) {
    return [];
  }

  if (Array.isArray(input)) {
    return input.map((value) => String(value).trim()).filter(Boolean);
  }

  if (typeof input === "string") {
    return input
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
  }

  return [];
};

const sanitizeProjects = (projects = []) =>
  Array.isArray(projects)
    ? projects
        .filter((project) => project?.title)
        .map((project) => ({
          title: String(project.title).trim(),
          description: String(project.description || "").trim(),
          techStack: toStringArray(project.techStack),
          projectUrl: String(project.projectUrl || "").trim(),
        }))
    : [];

const sanitizeCertifications = (certifications = []) =>
  Array.isArray(certifications)
    ? certifications
        .filter((certification) => certification?.name)
        .map((certification) => ({
          name: String(certification.name).trim(),
          issuer: String(certification.issuer || "").trim(),
          issueDate: certification.issueDate || null,
          credentialUrl: String(certification.credentialUrl || "").trim(),
        }))
    : [];

const buildProfileResponse = async (user) => {
  const profile = await StudentProfile.findOne({ userId: user._id });

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    profile,
  };
};

const ensureStudent = (user) => {
  if (user.role !== "student") {
    throw new ApiError(403, "This route is only available for students");
  }
};

const ensureStudentProfile = async (userId) => {
  let profile = await StudentProfile.findOne({ userId });

  if (!profile) {
    profile = await StudentProfile.create({ userId });
  }

  return profile;
};

export const getOwnProfile = asyncHandler(async (req, res) => {
  if (req.user.role === "student") {
    await syncLeaderboardForStudent(req.user._id);
  }
  const response = await buildProfileResponse(req.user);
  res.status(200).json(response);
});

export const updateStudentProfile = asyncHandler(async (req, res) => {
  ensureStudent(req.user);

  const profile = await ensureStudentProfile(req.user._id);
  const {
    rollNumber,
    branch,
    department,
    graduationYear,
    cgpa,
    skills,
    backlogs,
    certifications,
    projects,
  } = req.body;

  if (rollNumber !== undefined) profile.rollNumber = String(rollNumber).trim();
  if (branch !== undefined) profile.branch = String(branch).trim();
  if (department !== undefined) profile.department = String(department).trim();
  if (graduationYear !== undefined) profile.graduationYear = graduationYear || null;
  if (cgpa !== undefined) profile.cgpa = cgpa === "" ? null : Number(cgpa);
  if (backlogs !== undefined) profile.backlogs = Number(backlogs);
  if (skills !== undefined) profile.skills = toStringArray(skills);
  if (certifications !== undefined) profile.certifications = sanitizeCertifications(certifications);
  if (projects !== undefined) profile.projects = sanitizeProjects(projects);

  await profile.save();
  await syncLeaderboardForStudent(req.user._id);

  res.status(200).json({
    message: "Student profile updated",
    profile,
  });
});

export const uploadResume = asyncHandler(async (req, res) => {
  ensureStudent(req.user);

  if (!req.file) {
    throw new ApiError(400, "Resume file is required");
  }

  const profile = await ensureStudentProfile(req.user._id);
  profile.resumeUrl = `/uploads/resumes/${req.file.filename}`;
  await profile.save();
  await syncLeaderboardForStudent(req.user._id);

  res.status(200).json({
    message: "Resume uploaded successfully",
    resumeUrl: profile.resumeUrl,
    profile,
  });
});

export const updateStudentLinks = asyncHandler(async (req, res) => {
  ensureStudent(req.user);

  const { github, linkedin } = req.body;
  const profile = await ensureStudentProfile(req.user._id);

  if (github !== undefined) profile.github = String(github).trim();
  if (linkedin !== undefined) profile.linkedin = String(linkedin).trim();

  await profile.save();
  await syncLeaderboardForStudent(req.user._id);

  res.status(200).json({
    message: "Student links updated",
    profile,
  });
});
