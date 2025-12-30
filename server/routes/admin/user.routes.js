const express = require("express");
const {
  getUsers,
  createUser,
  updateUser,
  getUser,
  deleteUser,
  getAgentTrees,
  checkExistOrNotAgents,
  userLockUnlock,
  updateUserBalance,
  updateUserInfo,
} = require("../../controllers/admin/user.controller.js");

const router = express.Router();

router.get("/", getUsers);
router.get("/:id", getUser);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);
router.get("/user_management/agent_tree", getAgentTrees);
router.get("/user_management/check_agent_tree", checkExistOrNotAgents);
router.put("/user_management/lock_unlock", userLockUnlock);
router.put("/user_management/topup", updateUserBalance);
router.put("/user_management/update_info/:id", updateUserInfo);
module.exports = router;
