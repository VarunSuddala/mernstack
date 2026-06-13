import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes.js";
import assessmentRoutes from "./routes/assessment.routes.js";
import batchRoutes from "./routes/batch.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import requestContext from "./middleware/requestContext.middleware.js";
import { apiLimiter } from "./middleware/rateLimit.middleware.js";
import profileRoutes from "./routes/profile.routes.js";
import trainingRoutes from "./routes/training.routes.js";
import { errorHandler, notFound } from "./middleware/error.middleware.js";

const app = express();

app.set("trust proxy", 1);
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(requestContext);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/uploads", express.static("uploads"));
app.use("/api/v1", apiLimiter);

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/batches", batchRoutes);
app.use("/api/v1/training", trainingRoutes);
app.use("/api/v1/assessments", assessmentRoutes);
app.use("/api/v1/leaderboard", leaderboardRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
