const { User, Role, sequelize } = require("../../models");
const bcrypt = require("bcryptjs");
const generateToken = require("../../utils/jwt");
const { createOperationLog } = require("../admin/operation-log.controller.js");

const login = async (req, res) => {
  const { account, password, equipment, browser, ip_address } = req.body;
  try {
    const user = await User.findOne({
      where: { account },
      include: [{ model: Role, as: "role" }],
    });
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
    if (roleName !== "agent" && roleName !== "sub_account") {
      return res.status(403).json({
        message: "帐号密码错误",
      });
    }

    const parent = await User.findOne({
      where: { account: user.creator_account },
    });

    if(roleName === "sub_account" && user.state !== "online") {
      return res.status(403).json({
        message: "登录失败 帐号禁止登录",
      });
    } else if(roleName === "agent" && user.state !== "normal") {
      return res.status(403).json({
        message: "登录失败 帐号禁止登录",
      });
    }
    const t = await sequelize.transaction();
    const logData = {
      operator_user_id: user.id,
      operated_user_id: user.id,
      action: "login",
      ip_location: ip_address,
      operation_id: null,
      amount: null,
      remark: null
    };
    await createOperationLog(t, logData);
    await t.commit(); 
    return res.json({
      id: roleName === "sub_account" ? parent.id : user.id,
      account: roleName === "sub_account" ? parent.account : user.account,
      role: roleName,
      login_id: user.id,
      login_account: user.account,
      day_limit: user.day_limit,
      token: generateToken(user.id),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = login;
