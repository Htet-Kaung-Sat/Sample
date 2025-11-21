const { GameRound, GameSession } = require("../../models");
const { response } = require("../../utils/response.js");
const { createGameRoundSchema, updateGameRoundSchema } = require("../../validations/gameRound.validation.js");

const getGameRounds = async (req, res) => {
  try {
    const rounds = await GameRound.findAll({
      include: [{ model: GameSession, as: "gameSession" }],
      order: [["id", "DESC"]],
    });

    response(res, 200, true, "Game rounds fetched successfully", { rounds });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const getGameRound = async (req, res) => {
  try {
    const round = await GameRound.findByPk(req.params.id, {
      include: [{ model: GameSession, as: "gameSession" }],
    });

    if (!round) return response(res, 404, false, "Game round not found");

    response(res, 200, true, "Game round fetched successfully", { round });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const createGameRound = async (req, res) => {
  try {
    const { error, value } = createGameRoundSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const round = await GameRound.create(value);
    response(res, 201, true, "Game round created successfully", { round });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const updateGameRound = async (req, res) => {
  try {
    const { error, value } = updateGameRoundSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const round = await GameRound.findByPk(req.params.id);
    if (!round) return response(res, 404, false, "Game round not found");

    await round.update(value);
    response(res, 200, true, "Game round updated successfully", { round });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const deleteGameRound = async (req, res) => {
  try {
    const round = await GameRound.findByPk(req.params.id);
    if (!round) return response(res, 404, false, "Game round not found");

    await round.destroy();
    response(res, 200, true, "Game round deleted successfully");
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

module.exports = {
  getGameRounds,
  getGameRound,
  createGameRound,
  updateGameRound,
  deleteGameRound,
};
