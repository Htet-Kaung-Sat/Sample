const express = require("express");
const roleRoutes = require("./role.routes.js");
const userRoutes = require("./user.routes.js");

const router = express.Router();

router.use("/roles", roleRoutes);
router.use("/users", userRoutes);

module.exports = router;
