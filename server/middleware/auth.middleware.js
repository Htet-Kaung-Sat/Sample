const jwt = require("jsonwebtoken");
const { User } = require("../models");

const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ error: "TOKEN_INVALID", message: "No token, not authorized" });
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

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      error: "TOKEN_INVALID",
      message: "Not authorized, token failed",
    });
  }
};

module.exports = protect;
