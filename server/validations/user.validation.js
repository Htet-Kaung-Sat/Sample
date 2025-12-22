const Joi = require("joi");

// Create User Validation
const createUserSchema = Joi.object({
  account: Joi.string().min(2).max(50).required(),
  name: Joi.string().min(2).max(100).required(),
  password: Joi.string().min(6).required(),
  state: Joi.string().valid("online", "offline").optional(),
  role_id: Joi.number().integer().required(),
  creator_account: Joi.string().min(2).max(50).optional(),
  share: Joi.number().optional(),
  code_type: Joi.string(),
  commission: Joi.number(),
  upper_lower_type: Joi.string(),
  permissions: Joi.string().optional(),
  days_limit: Joi.number().integer().optional(),
});

// Update User Validation
const updateUserSchema = Joi.object({
  account: Joi.string().min(2).max(255).optional(),
  name: Joi.string().min(2).max(255).optional(),
  password: Joi.string().min(6).optional(),
  oldPassword: Joi.string().min(6).optional(),
  state: Joi.string().max(255).optional(),
  role_id: Joi.number().integer().optional(),
  nick_name: Joi.string().max(255).optional(),
  permissions: Joi.string().allow("").optional(),
  days_limit: Joi.number().integer().optional(),
  authUserId: Joi.number().integer().optional(),
});

const updateUserBalanceSchema = Joi.object({
  amount: Joi.number().required(),
  remark: Joi.string().min(2).max(100).optional(),
  status: Joi.string().required(),
  operator_user_id: Joi.number().integer().required(),
  operated_user_id: Joi.number().integer().required(),
  action: Joi.string().valid("points_boost",
          "deposit",
          "modify",
          "login",
          "wash_code",
          "recalculate",
          "cancel").required(),
  ip_location: Joi.string().max(255).required(),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  updateUserBalanceSchema
};
