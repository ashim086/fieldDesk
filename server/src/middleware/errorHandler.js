function errorHandler(err, req, res, next) {
  // Log error for server observability
  if (process.env.NODE_ENV !== "test") {
    console.error(`[Error] ${req.method} ${req.url}:`, err.message || err);
  }

  // Handle Mongoose Validation Error (400)
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      error: "Validation Error",
      details: messages,
    });
  }

  // Handle MongoDB Duplicate Key Error (409)
  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    const fieldName = fields.length > 0 ? fields.join(", ") : "field";
    return res.status(409).json({
      success: false,
      error: `A record with this ${fieldName} already exists`,
    });
  }

  // Handle Mongoose CastError / Invalid ID (400)
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      error: `Invalid format for field: ${err.path}`,
    });
  }

  // Generic or application-specific status
  const status = typeof err.status === "number" ? err.status : 500;
  const message =
    status === 500 && process.env.NODE_ENV === "production"
      ? "An unexpected internal server error occurred"
      : err.message || "Internal server error";

  res.status(status).json({
    success: false,
    error: message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
}

module.exports = errorHandler;
