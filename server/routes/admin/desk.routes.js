const express = require("express");
const {
  getDesks,
  createDesk,
  updateDesk,
  getDesk,
  deleteDesk,
  getDeskSummary,
  getBootSummary,
} = require("../../controllers/admin/desk.controller.js");

const router = express.Router();
router.get("/summary", getDeskSummary);
router.get("/boot_report/:deskId", getBootSummary);
router.post("/", createDesk);
router.get("/", getDesks);
router.put("/:id", updateDesk);
router.get("/:id", getDesk);
router.delete("/:id", deleteDesk);
module.exports = router;
