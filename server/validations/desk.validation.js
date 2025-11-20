const Joi = require("joi");

// Create Desk Validation
const createDeskSchema = Joi.object({
  type: Joi.string().valid("NIUNIU", "BACCARAT", "LONGHU").required(),
  name: Joi.string().min(2).max(100).required(),
});

// Update Desk Validation
const updateDeskSchema = Joi.object({
  type: Joi.string().valid("NIUNIU", "BACCARAT", "LONGHU").required(),
  name: Joi.string().min(2).max(100).required(),
});

module.exports = {
  createDeskSchema,
  updateDeskSchema,
};
