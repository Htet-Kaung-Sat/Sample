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
});

// Update User Validation
const updateUserSchema = Joi.object({
  account: Joi.string().min(2).max(50).optional(),
  name: Joi.string().min(2).max(100).optional(),
  password: Joi.string().min(6).optional(),
  state: Joi.string().valid("online", "offline").optional(),
  role_id: Joi.number().integer().optional(),
  nick_name: Joi.string().optional(),
});

const updateUserBalanceSchema = Joi.object({
  amount: Joi.number().required(),
  remark: Joi.string().min(2).max(100).optional(),
  status: Joi.string().required(),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  updateUserBalanceSchema
};
