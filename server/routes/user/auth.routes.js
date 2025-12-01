const express = require("express");
const login = require("../../controllers/user/auth.controller.js");

const router = express.Router();

router.post("/user_login", login);

module.exports = router;
