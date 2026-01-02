const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const http = require("http");
const { Server } = require("socket.io");
const colors = require("colors");
const initScannerService = require("./services/scanner.service.js");

const db = require("./models/index.js");

const adminRoute = require("./routes/admin/index.js");
const adminAuthRoute = require("./routes/admin/auth.routes.js");
const operatorRoute = require("./routes/operator/index.js");
const operatorAuthRoute = require("./routes/operator/auth.routes.js");
const userRoute = require("./routes/user/index.js");
const userAuthRoute = require("./routes/user/auth.routes.js");

const authMiddleware = require("./middleware/auth.middleware.js");

const mainSocket = require("./socket/index.js");

dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true,
  },
});

// Make io global
global.io = io;

// Start socket handlers
mainSocket(io);

// Initialize Scanner Service
initScannerService(io);

// Security middlewares
app.use(helmet());
app.use(compression());
app.use(morgan("dev"));

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
});

app.use("/api/auth", authLimiter);

// API routes
app.use("/api/auth", adminAuthRoute);
app.use("/api/auth", operatorAuthRoute);
app.use("/api/auth", userAuthRoute);

app.use("/api/admin", authMiddleware, adminRoute);
app.use("/api/operator", authMiddleware, operatorRoute);
app.use("/api/user", authMiddleware, userRoute);

// DB Connect
db.sequelize
  .authenticate()
  .then(() => console.log("Database connected".bgBlue.white))
  .catch((err) => console.log("DB Error:", err));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// Start server + socket
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server + Socket running on port ${PORT}`.bgGreen.white);
});
