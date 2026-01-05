const express = require("express");
const {
  createResult,
  getGameInfos,
  createNiuniuResult,
  getNiuniuResultsByDesk,
  finishGameSession,
} = require("../../controllers/operator/operator.controller.js");

const router = express.Router();

router.get("/game_infos/:id", getGameInfos);
router.post("/results", createResult);
router.post("/niuniu_results", createNiuniuResult);
router.get("/niuniu_results/:desk_id", getNiuniuResultsByDesk);
router.post("/finish_game_session/:desk_id", finishGameSession);

module.exports = router;
