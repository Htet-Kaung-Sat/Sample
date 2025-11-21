const express = require("express");
const roleRoutes = require("./role.routes.js");
const userRoutes = require("./user.routes.js");
const deskRoutes = require("./desk.routes.js");
const loginInfoRoutes = require("./loginInfo.routes.js");
const resultRoutes = require("./result.routes.js");
const gameRoutes = require("./game.routes.js");
const gameSessionRoutes = require("./gameSession.routes.js");
const gameRoundRoutes = require("./gameRound.routes.js");

const router = express.Router();

router.use("/roles", roleRoutes);
router.use("/users", userRoutes);
router.use("/desks", deskRoutes);
router.use("/login_infos", loginInfoRoutes);
router.use("/results", resultRoutes);
router.use("/games", gameRoutes);
router.use("/game_sessions", gameSessionRoutes);
router.use("/game_rounds", gameRoundRoutes);

module.exports = router;
