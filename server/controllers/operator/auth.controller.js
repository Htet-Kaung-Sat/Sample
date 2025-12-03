const { User, Desk, Role, LoginInfo } = require("../../models");
const bcrypt = require("bcryptjs");
const generateToken = require("../../utils/jwt");

const login = async (req, res) => {
  const { account, password, equipment, browser, ip_address, desk_no } =
    req.body;

  try {
    const user = await User.findOne({
      where: { account },
      include: [{ model: Role, as: "role" }],
    });

    if (!user) {
      return res.status(401).json({
        message: "请确认帐号密码正确再试一次",
      });
    }

    const desk = await Desk.findOne({
      where: { desk_no },
    });

    if (!desk) {
      return res.status(401).json({
        message: "Invalid Desk. Please check and try again.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "请确认帐号密码正确再试一次",
      });
    }

    const roleName = user.role?.name;

    await LoginInfo.create({
      user_id: user.id,
      state: roleName === "staff",
      equipment,
      browser,
      ip_address,
      site: "operator",
    });

    if (roleName !== "staff") {
      return res.status(403).json({
        message: "帐号禁止登入",
      });
    }

    return res.json({
      id: user.id,
      account: user.account,
      name: user.name,
      role: roleName,
      desk_id: desk.id,
      token: generateToken(user.id),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = login;
