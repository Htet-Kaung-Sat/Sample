const { Role } = require("../../models");
const { response } = require("../../utils/response.js");
const {
  createRoleSchema,
  updateRoleSchema,
} = require("../../validations/role.validation.js");

const { Op } = require("sequelize");

const getRoles = async (req, res) => {
  try {
    let { roleNames } = req.query; 
    if (roleNames && !Array.isArray(roleNames)) {
        roleNames = roleNames.split(', ');
    }
    let whereClause = {};
    if (roleNames && roleNames.length > 0) {
      whereClause.name = {
        [Op.in]: roleNames
      };
    }
    const roles = await Role.findAll({
      where: whereClause,
      order: [["id", "DESC"]],
    });

    response(res, 200, true, "Roles fetched successfully", { roles });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getRole = async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);

    if (!role) return response(res, 404, false, "Role not found");

    response(res, 200, true, "Role fetched successfully", { role });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const createRole = async (req, res) => {
  try {
    const { error, value } = createRoleSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const exists = await Role.findOne({ where: { name: value.name } });
    if (exists) return response(res, 400, false, "Role already exists");

    const role = await Role.create(value);
    response(res, 201, true, "Role created successfully", { role });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const updateRole = async (req, res) => {
  try {
    const { error, value } = updateRoleSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const role = await Role.findByPk(req.params.id);
    if (!role) return response(res, 404, false, "Role not found");

    await role.update(value);
    response(res, 200, true, "Role updated successfully", { role });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const deleteRole = async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);

    if (!role) return response(res, 404, false, "Role not found");

    await role.destroy();

    response(res, 200, true, "Role deleted successfully");
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

module.exports = {
  getRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
};
