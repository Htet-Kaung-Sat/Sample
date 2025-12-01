const express = require("express");
const {
  getDesks,
  createDesk,
  updateDesk,
  getDesk,
  deleteDesk,
  getTableTops,
  getBootSummary,
} = require("../../controllers/admin/desk.controller.js");

const router = express.Router();
router.get("/get_table_top", getTableTops);
router.get("/boot_report/:deskId", getBootSummary);
router.post("/", createDesk);
router.get("/", getDesks);
router.put("/:id", updateDesk);
router.get("/:id", getDesk);
router.delete("/:id", deleteDesk);
module.exports = router;
