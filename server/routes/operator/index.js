const express = require("express");
const operatorRoutes = require("./operator.routes.js");

const router = express.Router();

router.use("/", operatorRoutes);

module.exports = router;
