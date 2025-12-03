const express = require("express");
const rateLimit = require("express-rate-limit");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const dotenv = require("dotenv");
const colors = require("colors");
const { Sequelize } = require("sequelize");
const db = require("./models/index.js");
const adminRoute = require("./routes/admin/index.js");
const adminAuthRoute = require("./routes/admin/auth.routes.js");
const operatorRoute = require("./routes/operator/index.js");
const operatorAuthRoute = require("./routes/operator/auth.routes.js");
const userRoute = require("./routes/user/index.js");
const userAuthRoute = require("./routes/user/auth.routes.js");
const authMiddleware = require("./middleware/auth.middleware.js");
const { Server } = require("socket.io");

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001;

// Security
app.use(helmet());
app.use(compression());

// Logging
app.use(morgan("dev"));

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

// Body parser limits
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Middlewares
app.use(express.json());

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
});
app.use("/api/auth", authLimiter);

// Routes
app.use("/api/auth", adminAuthRoute);
app.use("/api/auth", operatorAuthRoute);
app.use("/api/auth", userAuthRoute);
app.use("/api/admin", authMiddleware, adminRoute);
app.use("/api/operator", authMiddleware, operatorRoute);
app.use("/api/user", authMiddleware, userRoute);

db.sequelize
  .authenticate()
  .then(() => console.log("Database connected!".bgBlue.white))
  .catch((err) => console.log("Error: " + err));

const server = app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`.bgGreen.white);
});

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`.bgCyan.black);

  socket.onAny((event, payload) => {
    if (event.startsWith("desk:") && event.endsWith(":startTimer")) {
      // Extract desk ID from event name
      const deskId = event.split(":")[1];
      console.log(`Start timer for desk ${deskId}:`, payload);

      // Emit update only for this desk
      io.emit(`desk:${deskId}:updateTimer`, payload);
    }

    if (event.startsWith("desk:") && event.endsWith(":status")) {
      const deskId = event.split(":")[1];
      console.log(`Desk ${deskId} status changed:`, payload);
      io.emit(`desk:${deskId}:updateStatus`, payload);
    }

    if (event.startsWith("desk:") && event.endsWith(":result")) {
      const deskId = event.split(":")[1];
      console.log(`Desk ${deskId} result changed:`, payload);
      io.emit(`desk:${deskId}:updateResult`, payload);
    }
  });
});
