require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");

const connectDB = require("./config/db");
const { seedDatabase } = require("./seed/seedData");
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
app.set("trust proxy", 1);

// Security headers with Helmet
app.use(
  helmet({
    contentSecurityPolicy: false, // API server does not serve HTML
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS configuration
const allowedOrigins = [CLIENT_URL, "http://localhost:3000", "http://127.0.0.1:3000"];
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked for origin: ${origin}`));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(cookieParser());

// CSRF defense in depth: reject cross-origin state-changing requests.
// Missing Origin is allowed for non-browser clients that authenticate with a Bearer token.
app.use((req, res, next) => {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ error: "Cross-origin request blocked" });
  }

  next();
});

// Payload size limits to protect against Denial-of-Service attacks
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Rate limiting - General API protection (500 requests per 15 minutes)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests from this IP address, please try again later." },
});

// Stricter rate limiting for login/register attempts (20 attempts per 15 minutes)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: "Too many authentication attempts, please try again in 15 minutes." },
});

// Request logging in development
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "FieldDesk Backend API",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Apply rate limiters
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api", apiLimiter);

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

if (require.main === module) {
  startServer();
}

module.exports = app;
