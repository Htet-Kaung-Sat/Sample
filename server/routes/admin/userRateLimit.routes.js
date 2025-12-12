const express = require("express");
const {
  getUserRateLimits,
  saveUserRateLimits,
} = require("../../controllers/admin/userRateLimit.controller.js");

const router = express.Router();

router.get("/:id", getUserRateLimits);
router.post("/save", saveUserRateLimits);
module.exports = router;
