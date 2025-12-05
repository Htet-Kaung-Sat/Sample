const express = require("express");
const {
  getDesks,
  getDesk,
  createDesk,
  updateDesk,
  deleteDesk,
  getTableTops,
  getBootSummary,
} = require("../../controllers/admin/desk.controller.js");

const router = express.Router();
router.get("/", getDesks);
router.get("/:id", getDesk);
router.post("/", createDesk);
router.put("/:id", updateDesk);
router.delete("/:id", deleteDesk);
router.get("/get_table_top", getTableTops);
router.get("/boot_report/:deskId", getBootSummary);
module.exports = router;
