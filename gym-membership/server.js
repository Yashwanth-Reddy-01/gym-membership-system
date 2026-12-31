// ROLE 1: Vikranth (252U1R9066) - Server setup, MongoDB connection, and .env configuration
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const planRoutes = require("./routes/planRoutes");
const memberRoutes = require("./routes/memberRoutes");
const checkinRoutes = require("./routes/checkinRoutes");
const userRoutes = require("./routes/userRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// Built-in & CORS middleware (Modules 1 & 5)
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || origin.startsWith("http://localhost:")) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json());

// Live health check endpoint (matches Case Study Figure 7 & 8)
app.get("/health", (_req, res) => {
  res.status(200).json({ message: "Gym Membership API is running" });
});

// Mount modular API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/checkins", checkinRoutes);

// Serve built frontend when client/dist exists (e.g. on Render), while keeping API health check on GET /
const clientDistPath = path.join(__dirname, "..", "client", "dist");
const hasClientDist = fs.existsSync(clientDistPath);

app.get("/", (req, res) => {
  if (hasClientDist && (req.headers.accept || "").includes("text/html")) {
    return res.sendFile(path.join(clientDistPath, "index.html"));
  }
  return res.status(200).json({ message: "Gym Membership API is running" });
});

if (hasClientDist) {
  app.use(express.static(clientDistPath));
  app.get(/^\/(?!api|health).*/, (_req, res) => {
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
}

// Role 6: 404 & centralized error middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Gym Membership API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server failed to start:", error.message);
    process.exit(1);
  }
}

startServer();
