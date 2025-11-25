const { User, Desk } = require("../../models");
const bcrypt = require("bcryptjs");
const generateToken = require("../../utils/jwt");

const login = async (req, res) => {
  const { account, password, desk_no } = req.body;

  try {
    const user = await User.findOne({
      where: { account },
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid account. Please check and try again.",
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
        message: "Invalid password. Please check and try again.",
      });
    }

    return res.json({
      id: user.id,
      account: user.account,
      name: user.name,
      desk_id: desk.id,
      token: generateToken(user.id),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = login;
