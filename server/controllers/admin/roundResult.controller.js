const { RoundResult, GameRound, Result } = require("../../models");
const { response } = require("../../utils/response.js");
const {
  createRoundResultSchema,
  updateRoundResultSchema,
} = require("../../validations/roundResult.validation.js");

const createRoundResult = async (req, res) => {
  try {
    const { error, value } = createRoundResultSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const roundResult = await RoundResult.create(value);
    response(res, 201, true, "RoundResult created successfully", {
      roundResult,
    });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const updateRoundResult = async (req, res) => {
  try {
    const { error, value } = updateRoundResultSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const roundResult = await RoundResult.findByPk(req.params.id);
    if (!roundResult)
      return response(res, 404, false, "RoundResult not found");

    await roundResult.update(value);
    response(res, 200, true, "RoundResult updated successfully", {
      roundResult,
    });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const getRoundResults = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;
    const offset = (page - 1) * limit;

    const results = await RoundResult.findAndCountAll({
      limit,
      offset,
      order: [["id", "DESC"]],
      include: [
        { model: GameRound, as: "round" },
        { model: Result, as: "result" },
      ],
    });

    response(res, 200, true, "RoundResults fetched successfully", {
      roundResults: results.rows,
      pagination: {
        total: results.count,
        page,
        limit,
        totalPages: Math.ceil(results.count / limit),
      },
    });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const getRoundResult = async (req, res) => {
  try {
    const roundResult = await RoundResult.findByPk(req.params.id, {
      include: [
        { model: GameRound, as: "round" },
        { model: Result, as: "result" },
      ],
    });

    if (!roundResult)
      return response(res, 404, false, "RoundResult not found");

    response(res, 200, true, "RoundResult fetched successfully", {
      roundResult,
    });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const deleteRoundResult = async (req, res) => {
  try {
    const roundResult = await RoundResult.findByPk(req.params.id);
    if (!roundResult)
      return response(res, 404, false, "RoundResult not found");

    await roundResult.destroy();

    response(res, 200, true, "RoundResult deleted successfully");
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

module.exports = {
  createRoundResult,
  updateRoundResult,
  getRoundResults,
  getRoundResult,
  deleteRoundResult,
};
