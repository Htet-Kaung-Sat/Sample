const express = require("express");
const {
  getUsers,
  createUser,
  updateUser,
  getUser,
  deleteUser,
  getAgents,
} = require("../../controllers/admin/user.controller.js");

const router = express.Router();

router.post("/", createUser);
router.get("/", getUsers);
router.put("/:id", updateUser);
router.get("/:id", getUser);
router.delete("/:id", deleteUser);
router.get("/user_management/acting", getAgents);

module.exports = router;
