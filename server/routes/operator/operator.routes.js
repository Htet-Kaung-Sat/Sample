const express = require("express");
const {
  createResult,
  getGameInfos,
} = require("../../controllers/operator/operator.controller.js");

const router = express.Router();

router.get("/game_infos/:id", getGameInfos);
router.post("/results", createResult);

module.exports = router;
