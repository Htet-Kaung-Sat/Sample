const express = require("express");
const {
  getUserRateLimits
} = require("../../controllers/admin/userRateLimit.controller.js");

const router = express.Router();

router.get("/:id", getUserRateLimits);
module.exports = router;
