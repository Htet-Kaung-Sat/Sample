const jwt = require("jsonwebtoken");
const { User } = require("../models");

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  if (!token) {
    return res.status(401).json({
      error: "TOKEN_INVALID",
      message: "No token, not authorized",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findOne({
      where: { id: decoded.id },
      attributes: { exclude: ["password"] },
    });

    if (!user) {
      return res.status(401).json({
        error: "TOKEN_INVALID",
        message: "User not found, not authorized",
      });
    }

    if (decoded.token_version !== user.token_version) {
      return res.status(401).json({
        error: "TOKEN_INVALID",
        message: "账号已在其他设备登录，请重新登录",
      });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      error: "TOKEN_INVALID",
      message: "Not authorized, token failed",
    });
  }
};

module.exports = protect;
