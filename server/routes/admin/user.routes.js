const express = require("express");
const {
  getUsers,
  createUser,
  updateUser,
  getUser,
  deleteUser,
  getAgents,
  getMembers,
} = require("../../controllers/admin/user.controller.js");

const router = express.Router();

router.get("/", getUsers);
router.get("/:id", getUser);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);
router.get("/user_management/acting", getAgents);
router.get("/user_management/members", getMembers);
module.exports = router;
