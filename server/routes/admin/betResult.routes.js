const express = require("express");
const {
  getBetResults,
  createBetResult,
  updateBetResult,
  getBetResult,
  deleteBetResult,
  getBetResultsByUserId,
  getUserBetResultsbyDate,
  getAgentsAndSubAgentbyDate,
  getMembersBetsbyDate
} = require("../../controllers/admin/betResult.controller.js");

const router = express.Router();

router.get("/get_member_bets", getMembersBetsbyDate);
router.get("/agent_subagent_info_by_date", getAgentsAndSubAgentbyDate);
router.get("/user_bet_results_by_date", getUserBetResultsbyDate);
router.post("/", createBetResult);
router.get("/by_id", getBetResultsByUserId);
router.get("/", getBetResults);
router.put("/:id", updateBetResult);
router.get("/:id", getBetResult);
router.delete("/:id", deleteBetResult);
module.exports = router;
