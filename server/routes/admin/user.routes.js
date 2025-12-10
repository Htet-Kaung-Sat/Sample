const express = require("express");
const {
  getUsers,
  createUser,
  updateUser,
  getUser,
  deleteUser,
  getAgentTrees,
  checkExistOrNotAgents,
  getMembers,
  getMemberAndUpperAgent,
  updateUserBalance,
  getUsersForManagement
} = require("../../controllers/admin/user.controller.js");

const router = express.Router();

router.get("/", getUsers);
router.get("/:id", getUser);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);
router.get("/user_management/agent_tree", getAgentTrees);
router.get("/user_management/check_agent_tree", checkExistOrNotAgents);
router.get("/user_management/members", getMembers);
router.get("/user_management/topup", getMemberAndUpperAgent);
router.put("/user_management/topup_update/:agentId/:memberId", updateUserBalance);
router.get("/user_management/users", getUsersForManagement);
module.exports = router;
