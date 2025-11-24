const express = require("express");
const {
  getRoundResults,
  createRoundResult,
  updateRoundResult,
  getRoundResult,
  deleteRoundResult,
} = require("../../controllers/admin/roundResult.controller.js");

const router = express.Router();

router.post("/", createRoundResult);
router.get("/", getRoundResults);
router.put("/:id", updateRoundResult);
router.get("/:id", getRoundResult);
router.delete("/:id", deleteRoundResult);

module.exports = router;
