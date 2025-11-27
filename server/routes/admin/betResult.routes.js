const express = require("express");
const {
  getBetResults,
  createBetResult,
  updateBetResult,
  getBetResult,
  deleteBetResult,
  getBetResultsByUserId
} = require("../../controllers/admin/betResult.controller.js");

const router = express.Router();

router.post("/", createBetResult);
router.get("/by_id", getBetResultsByUserId);
router.get("/", getBetResults);
router.put("/:id", updateBetResult);
router.get("/:id", getBetResult);
router.delete("/:id", deleteBetResult);
module.exports = router;
