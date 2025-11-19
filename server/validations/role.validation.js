const Joi = require("joi");

// Create Role Validation
const createRoleSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
});

// Update Role Validation
const updateRoleSchema = Joi.object({
  name: Joi.string().min(2).max(50).optional(),
});

module.exports = {
  createRoleSchema,
  updateRoleSchema,
};
