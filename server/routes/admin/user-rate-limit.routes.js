const express = require("express");
const {
  /* getUserRateLimits, */
  getUpperUserRateLimits,
  saveUserRateLimits,
} = require("../../controllers/admin/user-rate-limit.controller.js");

const router = express.Router();

/* router.get("/:id", getUserRateLimits); */
router.get("/new_user/upper_user_rate", getUpperUserRateLimits);
router.post("/save", saveUserRateLimits);
module.exports = router;
