import ApiError from "../utils/ApiError.js";

export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (error, _req, res, _next) => {
  const derivedStatusCode =
    error.statusCode ||
    (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError" ? 401 : null) ||
    (error.name === "MulterError" ? 400 : null) ||
    500;
  const message =
    error.message ||
    (derivedStatusCode === 401 ? "Authentication failed" : "Internal server error");

  if (derivedStatusCode >= 500) {
    console.error(
      JSON.stringify({
        level: "error",
        event: "request_failed",
        requestId: _req.requestId || null,
        message,
        stack: error.stack,
      }),
    );
  }

  res.status(derivedStatusCode).json({
    message,
    requestId: _req.requestId || null,
    ...(process.env.NODE_ENV !== "production" && { stack: error.stack }),
  });
};
