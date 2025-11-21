const express = require("express");
const {
  getGameSessions,
  createGameSession,
  updateGameSession,
  getGameSession,
  deleteGameSession,
} = require("../../controllers/admin/gameSession.controller.js");

const router = express.Router();

router.post("/", createGameSession);
router.get("/", getGameSessions);
router.put("/:id", updateGameSession);
router.get("/:id", getGameSession);
router.delete("/:id", deleteGameSession);

module.exports = router;
