const { where } = require("sequelize");
const { User, Role } = require("../../models");
const { response } = require("../../utils/response.js");
const {
  createUserSchema,
  updateUserSchema,
} = require("../../validations/user.validation.js");

const createUser = async (req, res) => {
  try {
    const { error, value } = createUserSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    // Check if account already exists
    const exists = await User.findOne({ where: { account: value.account } });
    if (exists) return response(res, 400, false, "Account already exists");

    const user = await User.create(value);
    response(res, 201, true, "User created successfully", { user });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;
    const offset = (page - 1) * limit;

    const users = await User.findAndCountAll({
      limit,
      offset,
      order: [["id", "DESC"]],
      include: [{ model: Role, as: "role" }],
    });

    response(res, 200, true, "Users fetched successfully", {
      users: users.rows,
      pagination: {
        total: users.count,
        page,
        limit,
        totalPages: Math.ceil(users.count / limit),
      },
    });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [{ model: Role, as: "role" }],
    });

    if (!user) return response(res, 404, false, "User not found");

    response(res, 200, true, "User fetched successfully", { user });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { error, value } = updateUserSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const user = await User.findByPk(req.params.id);
    if (!user) return response(res, 404, false, "User not found");

    await user.update(value);
    response(res, 200, true, "User updated successfully", { user });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) return response(res, 404, false, "User not found");

    await user.destroy();

    response(res, 200, true, "User deleted successfully");
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getAgents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const account = req.query.account;
    const offset = (page - 1) * limit;
    const users = await User.findAndCountAll({
      where: {
        creator_account: account,
        role_id: 6,
      },
      limit,
      offset,
      order: [["id", "DESC"]],
      include: [{ model: Role, as: "role" }],
    });

    response(res, 200, true, "Users fetched successfully", {
      users: users.rows,
      pagination: {
        total: users.count,
        page,
        limit,
        totalPages: Math.ceil(users.count / limit),
      },
    });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getMembers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const account = req.query.account;
    const offset = (page - 1) * limit;

    const users = await User.findAndCountAll({
      where: {
        creator_account: account,
        "$role.name$": "member",
      },
      include: [
        { model: Role, as: "role" }
      ],
      limit,
      offset,
      order: [["id", "DESC"]],
    });

    response(res, 200, true, "Members fetched successfully", {
      users: users.rows,
      pagination: {
        total: users.count,
        page,
        limit,
        totalPages: Math.ceil(users.count / limit),
      },
    });

  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};


module.exports = {
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getAgents,
  getMembers,
};
