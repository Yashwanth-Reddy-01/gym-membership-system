// ROLE 6: B. Navdeep (252U1R9017) - Error handling & async file logging (Modules 5 & 6)
const fs = require("fs");
const path = require("path");

const logDir = path.join(__dirname, "..", "logs");
const errorLogPath = path.join(logDir, "error.log");

async function logErrorToFile(req, statusCode, message, err) {
  try {
    await fs.promises.mkdir(logDir, { recursive: true });
    const entry = `[${new Date().toISOString()}] ${statusCode} ${req.method} ${req.originalUrl} - ${message}\n${
      statusCode === 500 && err && err.stack ? `${err.stack}\n` : ""
    }`;
    await fs.promises.appendFile(errorLogPath, entry, "utf8");
  } catch (logErr) {
    console.error("Failed to write error log:", logErr.message);
  }
}

function notFound(req, res, _next) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, _next) {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || "Internal server error.";

  // Mongoose invalid ObjectId
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `Duplicate value for ${field}. An entry already exists.`;
  }

  // Mongoose schema validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(" ");
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token expired.";
  }

  // Malformed JSON body
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Malformed JSON request body.";
  }

  if (statusCode >= 500) {
    console.error("Server Error:", err);
  }
  // Asynchronous error logging via Node.js fs module (Module 6)
  logErrorToFile(req, statusCode, message, err);

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === "development" && statusCode === 500
      ? { stack: err.stack }
      : {}),
  });
}

module.exports = { notFound, errorHandler };
