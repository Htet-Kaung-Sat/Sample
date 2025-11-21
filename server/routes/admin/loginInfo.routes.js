const express = require("express");
const {
  createLoginInfo,
  getLoginInfos,
  getLoginInfo,
} = require("../../controllers/admin/loginInfo.controller.js");

const router = express.Router();

router.post("/", createLoginInfo);
router.get("/", getLoginInfos);
router.get("/:id", getLoginInfo);

module.exports = router;
