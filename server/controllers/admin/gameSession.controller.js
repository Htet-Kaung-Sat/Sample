const { Desk, GameSession, User } = require("../../models");
const { response } = require("../../utils/response.js");
const {
  createGameSessionSchema,
  updateGameSessionSchema,
} = require("../../validations/gameSession.validation.js");

const getGameSessions = async (req, res) => {
  try {
    const sessions = await GameSession.findAll({
      include: [
        { model: Desk, as: "desk" },
        { model: User, as: "user" },
      ],
      order: [["id", "DESC"]],
    });

    response(res, 200, true, "Game sessions fetched successfully", { sessions });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const getGameSession = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await GameSession.findByPk(id, {
      include: [
        { model: Desk, as: "desk" },
        { model: User, as: "user" },
      ],
    });

    if (!session) return response(res, 404, false, "GameSession not found");

    response(res, 200, true, "GameSession fetched successfully", { session });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const createGameSession = async (req, res) => {
  try {
    const { error, value } = createGameSessionSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const session = await GameSession.create(value);
    response(res, 201, true, "GameSession created successfully", { session });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const updateGameSession = async (req, res) => {
  try {
    const { error, value } = updateGameSessionSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const { id } = req.params;
    const session = await GameSession.findByPk(id);
    if (!session) return response(res, 404, false, "GameSession not found");

    await session.update(value);
    response(res, 200, true, "GameSession updated successfully", { session });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const deleteGameSession = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await GameSession.findByPk(id);
    if (!session) return response(res, 404, false, "GameSession not found");

    await session.destroy();
    response(res, 200, true, "GameSession deleted successfully");
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

module.exports = {
  getGameSessions,
  getGameSession,
  createGameSession,
  updateGameSession,
  deleteGameSession,
};
