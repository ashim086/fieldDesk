require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const connectDB = require("./config/db");
const { seedDatabase } = require("./seed/seedData");
const { extractScope } = require("./middleware/scope");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const organizationRoutes = require("./routes/organizationRoutes");
const staffRoutes = require("./routes/staffRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const permissionRoutes = require("./routes/permissionRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: [CLIENT_URL, "http://localhost:3000", "http://127.0.0.1:3000"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "x-user-id",
      "x-role",
      "x-organization-id",
    ],
  })
);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging in development
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Scoping middleware for multi-tenancy and RBAC
app.use("/api", extractScope);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "FieldDesk Backend API",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API Routes
app.use("/api", authRoutes);
app.use("/api", organizationRoutes);
app.use("/api", staffRoutes);
app.use("/api", ticketRoutes);
app.use("/api", permissionRoutes);
app.use("/api", analyticsRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: `Endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler
app.use(errorHandler);

// Connect DB and start server
async function startServer() {
  try {
    await connectDB();
    // Auto-seed if collections are empty
    await seedDatabase(false);

    app.listen(PORT, () => {
      console.log(`[FieldDesk API] Server running on http://localhost:${PORT}`);
      console.log(`[FieldDesk API] Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error("[FieldDesk API] Failed to start server:", error.message);
    process.exit(1);
  }
}

// Start if executed directly
if (require.main === module) {
  startServer();
}

module.exports = app;
