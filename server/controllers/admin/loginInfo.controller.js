const { LoginInfo, User } = require("../../models/index.js");
const { response } = require("../../utils/response.js");
const { loginSchema } = require("../../validations/loginInfo.validation.js");

const createLoginInfo = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const session = await LoginInfo.create(value);

    response(res, 201, true, "LoginInfo saved successfully", { session });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const getLoginInfos = async (req, res) => {
  try {
   const logins = await LoginInfo.findAll({
        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "account", "name"]
          }
        ],
        order: [["id", "DESC"]],
      });
    response(res, 200, true, "LoginInfos fetched successfully", { logins });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const getLoginInfo = async (req, res) => {
  try {
    const login = await LoginInfo.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "account", "name"]
        }
      ]
    });

    if (!login) return response(res, 404, false, "LoginInfo not found");

    response(res, 200, true, "LoginInfo fetched successfully", { login });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

module.exports = {
  createLoginInfo,
  getLoginInfos,
  getLoginInfo,
};
