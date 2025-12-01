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
router.get("/report_mamnagement/by_id", getBetResultsByUserId);
router.get("/report_mamnagement/user_bet_results", getUserBetResultsbyDate);
router.get("/report_mamnagement/agent_subagent_info", getAgentsAndSubAgentbyDate);
router.get("/report_mamnagement/get_member_bets", getMembersBetsbyDate);
router.get("/report_mamnagement/get_code_lookup", getCodeLookUpData);
module.exports = router;
