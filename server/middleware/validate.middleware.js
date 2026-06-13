import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

const validators = {
  string: (value) => typeof value === "string",
  email: (value) =>
    typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim().toLowerCase()),
  url: (value) => {
    if (typeof value !== "string" || !value.trim()) return false;
    try {
      const parsed = new URL(value);
      return ["http:", "https:"].includes(parsed.protocol);
    } catch {
      return false;
    }
  },
  number: (value) => value !== "" && Number.isFinite(Number(value)),
  array: (value) => Array.isArray(value),
  objectId: (value) => mongoose.Types.ObjectId.isValid(value),
};

export const validateBody = (schema) => (req, _res, next) => {
  const errors = [];

  for (const [field, rules] of Object.entries(schema)) {
    const value = req.body[field];
    const isMissing = value === undefined || value === null || value === "";

    if (rules.required && isMissing) {
      errors.push(`${field} is required`);
      continue;
    }

    if (isMissing) {
      continue;
    }

    if (rules.type && validators[rules.type] && !validators[rules.type](value)) {
      errors.push(`${field} must be a valid ${rules.type}`);
      continue;
    }

    if (rules.enum && !rules.enum.includes(value)) {
      errors.push(`${field} must be one of: ${rules.enum.join(", ")}`);
    }

    if (rules.minLength && String(value).trim().length < rules.minLength) {
      errors.push(`${field} must be at least ${rules.minLength} characters long`);
    }

    if (rules.min !== undefined && Number(value) < rules.min) {
      errors.push(`${field} must be at least ${rules.min}`);
    }

    if (rules.max !== undefined && Number(value) > rules.max) {
      errors.push(`${field} must be at most ${rules.max}`);
    }
  }

  if (errors.length) {
    return next(new ApiError(422, errors.join("; ")));
  }

  return next();
};
