const express = require("express");
const login = require("../../controllers/operator/auth.controller.js");

const router = express.Router();

router.post("/operator_login", login);

module.exports = router;
