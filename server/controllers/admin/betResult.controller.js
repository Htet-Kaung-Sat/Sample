const { BetResult, Result, Bet } = require("../../models");
const { response } = require("../../utils/response.js");
const {
  createBetResultSchema,
  updateBetResultSchema,
} = require("../../validations/betResult.validation.js");

const createBetResult = async (req, res) => {
  try {
    const { error, value } = createBetResultSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);
    const betResult = await BetResult.create(value);
    response(res, 201, true, "Bet result created successfully", { betResult });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const updateBetResult = async (req, res) => {
  try {
    const { error, value } = updateBetResultSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const betResult = await BetResult.findByPk(req.params.id);
    if (!betResult) return response(res, 404, false, "Bet Result not found");

    await betResult.update(value);
    response(res, 200, true, "Bet Result updated successfully", { betResult });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const getBetResults = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;
    const offset = (page - 1) * limit;

    const betResults = await BetResult.findAndCountAll({
      limit,
      offset,
      order: [["id", "DESC"]],
      include: [
        {
          model: Result,
          as: "result"
        },
        {
          model: Bet,
          as: "bet"
        },
      ],
    });

    response(res, 200, true, "Bet Results fetched successfully", {
      betResults: betResults.rows,
      pagination: {
        total: betResults.count,
        page,
        limit,
        totalPages: Math.ceil(betResults.count / limit),
      },
    });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getBetResult = async (req, res) => {
  try {
    const betresult = await BetResult.findByPk(req.params.id, {
        include: [
        {
          model: Result,
          as: "result"
        },
        {
          model: Bet,
          as: "bet"
        },
      ],
    });
    if (!betresult) return response(res, 404, false, "Bet not found");

    response(res, 200, true, "Bet Result fetched successfully", { betresult });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const deleteBetResult = async (req, res) => {
  try {
    const betResult = await BetResult.findByPk(req.params.id);
    if (!betResult) return response(res, 404, false, "Bet Result not found");

    await betResult.destroy();

    response(res, 200, true, "Bet deleted successfully");
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

module.exports = {
  createBetResult,
  updateBetResult,
  getBetResults,
  getBetResult,
  deleteBetResult,
};