const express = require("express");
const {
  createResult,
  getGameInfos,
  createNiuniuResult,
  getNiuniuResultsByDesk,
  finishGameSession,
  invalidGame,
} = require("../../controllers/operator/operator.controller.js");

const router = express.Router();

router.get("/game_infos/:id", getGameInfos);
router.post("/results", createResult);
router.post("/niuniu_results", createNiuniuResult);
router.get("/niuniu_results/:desk_id", getNiuniuResultsByDesk);
router.post("/finish_game_session/:desk_id", finishGameSession);
router.post("/invalid_game", invalidGame);

module.exports = router;
