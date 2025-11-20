const express = require("express");
const roleRoutes = require("./role.routes.js");
const userRoutes = require("./user.routes.js");
const deskRoutes = require("./desk.routes.js");
const loginInfoRoutes = require("./loginInfo.route.js");

const router = express.Router();

router.use("/roles", roleRoutes);
router.use("/users", userRoutes);
router.use("/desks", deskRoutes);
router.use("/login_infos", loginInfoRoutes);

module.exports = router;
