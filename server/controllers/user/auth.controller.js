const { User, Role, LoginInfo } = require("../../models");
const bcrypt = require("bcryptjs");
const generateToken = require("../../utils/jwt");

const login = async (req, res) => {
  const { account, password, equipment, browser, ip_address } = req.body;

  try {
    const user = await User.findOne({
      where: { account },
      include: [{ model: Role, as: "role" }],
    });
    const lastSerial = await LoginInfo.findOne({
      order: [["serial_number", "DESC"]]
    });
    let nextSerial = lastSerial ? parseInt(lastSerial.serial_number) + 1 : 1;
    const serial_number = String(nextSerial).padStart(8, "0");
    if (!user) {
      return res.status(401).json({
        message: "请确认帐号密码正确再试一次",
      });
    }
    if (user.login_flg === true) {
      return res.status(403).json({ 
        message: "该帐号已在其他地方登录，请先退出或联系管理员" 
      });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await LoginInfo.create({
        user_id: user.id,
        serial_number,
        state: "失败",
        equipment,
        browser,
        ip_address,
        site: "user",
      });
      return res.status(401).json({
        message: "请确认帐号密码正确再试一次",
      });
    }
    const roleName = user.role?.name;
    if (roleName !== "member") {
      await LoginInfo.create({
        user_id: user.id,
        serial_number,
        state: "禁止登录",
        equipment,
        browser,
        ip_address,
        site: "user",
      });
      return res.status(403).json({
        message: "帐号禁止登入",
      });
    }
    await LoginInfo.create({
      user_id: user.id,
      serial_number,
      state: "登录",
      equipment,
      browser,
      ip_address,
      site: "user",
    });
    await user.update({ login_flg: true });

    return res.json({
      id: user.id,
      account: user.account,
      name: user.name,
      role: roleName,
      token: generateToken(user.id),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = login;
