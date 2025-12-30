const express = require("express");
const {
  getResultsByDesk,
  createBetResult,
  updateBetResult,
  cancelBetResult,
  updateBetKey,
  updateGameRound,
} = require("../../controllers/user/user.controller.js");

const router = express.Router();

router.get("/results_by_desk/:id", getResultsByDesk);
router.post("/bet_results", createBetResult);
router.put("/bet_results", updateBetResult);
router.post("/cancle_bet_results", cancelBetResult);
router.put("/bet_keys", updateBetKey);
router.put("/game_rounds/:id", updateGameRound);

module.exports = router;
