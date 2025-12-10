const express = require("express");
const {
  getBets,
  createBet,
  updateBet,
  getBet,
  deleteBet,
  getBetLimitRange,
  getUpperLevelAgentRangeLimit
} = require("../../controllers/admin/bet.controller.js");

const router = express.Router();

router.post("/", createBet);
router.get("/", getBets);
router.put("/:id", updateBet);
router.get("/:id", getBet);
router.delete("/:id", deleteBet);
router.get("/bet_limit/:id", getBetLimitRange);
router.get("/upper_level_range_limit/:creator_account", getUpperLevelAgentRangeLimit);
module.exports = router;
