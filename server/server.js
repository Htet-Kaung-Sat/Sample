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
const authRoute = require("./routes/auth.routes.js");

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
app.use("/api/auth", authRoute);
app.use("/api/admin", adminRoute);

db.sequelize
  .authenticate()
  .then(() => console.log("Database connected!".bgBlue.white))
  .catch((err) => console.log("Error: " + err));

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`.bgGreen.white);
});
