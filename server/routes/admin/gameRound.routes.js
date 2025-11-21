const express = require("express");
const {
  getGameRounds,
  createGameRound,
  updateGameRound,
  getGameRound,
  deleteGameRound,
} = require("../../controllers/admin/gameRound.controller.js");

const router = express.Router();

router.post("/", createGameRound);
router.get("/", getGameRounds);
router.put("/:id", updateGameRound);
router.get("/:id", getGameRound);
router.delete("/:id", deleteGameRound);

module.exports = router;
