const express = require("express");
const {
  createResult,
  getGameInfos,
  createNiuniuResult,
  getNiuniuResultsByDesk,
} = require("../../controllers/operator/operator.controller.js");

const router = express.Router();

router.get("/game_infos/:id", getGameInfos);
router.post("/results", createResult);
router.post("/niuniu_results", createNiuniuResult);
router.get("/niuniu_results/:deskId", getNiuniuResultsByDesk);

module.exports = router;
