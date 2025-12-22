const { User, Role, sequelize } = require("../../models");
const bcrypt = require("bcryptjs");
const generateToken = require("../../utils/jwt");
const { createOperationLog } = require("../admin/operationLog.controller.js");

const login = async (req, res) => {
  const { account, password, equipment, browser, ip_address } = req.body;
  const t = await sequelize.transaction();
  try {
    const user = await User.findOne({
      where: { account },
      include: [{ model: Role, as: "role" }],
    });
    const logsData = {
      operator_user_id: user.id,
      operated_user_id: user.id,
      action: "login",
      ip_location: ip_address,
      amount: null,
      remark: null
    };
    if (!user) {
      return res.status(401).json({
        message: "帐号密码错误",
      });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "帐号密码错误",
      });
    }
    const roleName = user.role?.name;
    if (roleName !== "agent") {
      return res.status(403).json({
        message: "帐号密码错误",
      });
    }
    await createOperationLog(t, logsData);
    await t.commit(); 
    return res.json({
      id: user.id,
      account: user.account,
      name: user.name,
      role: roleName,
      creator_account: user.creator_account,
      token: generateToken(user.id),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = login;
