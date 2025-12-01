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
  getMembersBetsbyDate,
  getCodeLookUpData
} = require("../../controllers/admin/betResult.controller.js");

const router = express.Router();

router.get("/", getBetResults);
router.post("/", createBetResult);
router.put("/:id", updateBetResult);
router.get("/:id", getBetResult);
router.delete("/:id", deleteBetResult);
router.get("/by_id", getBetResultsByUserId);
router.get("/user_bet_results_by_date", getUserBetResultsbyDate);
router.get("/agent_subagent_info_by_date", getAgentsAndSubAgentbyDate);
router.get("/get_member_bets", getMembersBetsbyDate);
router.get("/report_mamnagement/get_code_lookup", getCodeLookUpData);
module.exports = router;
