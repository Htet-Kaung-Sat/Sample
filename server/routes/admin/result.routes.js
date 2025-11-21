const express = require("express");
const {
  getResults,
  createResult,
  updateResult,
  getResult,
  deleteResult,
} = require("../../controllers/admin/result.controller.js");

const router = express.Router();

router.post("/", createResult);
router.get("/", getResults);
router.put("/:id", updateResult);
router.get("/:id", getResult);
router.delete("/:id", deleteResult);

module.exports = router;
