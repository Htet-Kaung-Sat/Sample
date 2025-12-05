const {
  Desk,
  Game,
  GameSession,
  GameRound,
  Result,
  RoundResult,
} = require("../../models");
const { response } = require("../../utils/response.js");

const getGameInfos = async (req, res) => {
  try {
    const desk = await Desk.findByPk(req.params.id, {
      include: [
        {
          model: Game,
          as: "game",
        },
      ],
    });

    if (!desk) return response(res, 404, false, "Desk not found");

    let session = await GameSession.findOne({
      where: {
        desk_id: desk.id,
        status: "active",
      },
    });

    if (!session) {
      const lastSession = await GameSession.findOne({
        where: { desk_id: desk.id },
        order: [["session_no", "DESC"]],
      });

      const nextSessionNo = lastSession ? lastSession.session_no + 1 : 1;

      session = await GameSession.create({
        desk_id: desk.id,
        user_id: req.user.id,
        status: "active",
        session_no: nextSessionNo,
        start_time: new Date(),
      });

      await GameRound.create({
        session_id: session.id,
        round_no: 1,
        status: "active",
      });
    }

    const lastRound = await GameRound.findOne({
      where: { session_id: session.id },
      order: [["round_no", "DESC"]],
    });

    const sessionCount = await GameSession.count({
      where: { desk_id: desk.id },
    });

    const rounds = await GameRound.findAll({
      where: { session_id: session.id },
      order: [["round_no", "ASC"]],
    });

    const roundIds = rounds.map((r) => r.id);

    const roundResults = await RoundResult.findAll({
      where: { round_id: roundIds },
      include: [
        {
          model: Result,
          as: "result",
        },
      ],
    });

    const resultsMap = {};

    roundResults.forEach((rr) => {
      if (!resultsMap[rr.round_id]) {
        resultsMap[rr.round_id] = [];
      }
      resultsMap[rr.round_id].push(rr.result.key);
    });

    const results = Object.keys(resultsMap).map((roundId) => ({
      round_id: Number(roundId),
      key: resultsMap[roundId].join("|"),
    }));

    response(res, 200, true, "Desk fetched successfully", {
      desk,
      session,
      lastRound,
      sessionCount,
      results,
    });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const createResult = async (req, res) => {
  try {
    const { round_id, result, game_id, baccarat_type } = req.body;

    const resultKeys = result.split("|");

    const resultRecords = await Result.findAll({
      where: {
        game_id,
        baccarat_type,
        key: resultKeys,
      },
    });

    if (resultRecords.length === 0) {
      return response(res, 404, false, "No matching Result records found");
    }

    const createdRoundResults = [];

    for (const r of resultRecords) {
      const rr = await RoundResult.create({
        round_id,
        result_id: r.id,
      });

      createdRoundResults.push(rr);
    }

    const currentRound = await GameRound.findByPk(round_id);

    if (!currentRound) {
      return response(res, 404, false, "Round not found");
    }

    currentRound.status = "finished";
    await currentRound.save();

    const newRound = await GameRound.create({
      session_id: currentRound.session_id,
      round_no: currentRound.round_no + 1,
      status: "active",
    });

    response(res, 201, true, "RoundResult created successfully", {
      roundResults: createdRoundResults,
      finishedRound: currentRound,
      newRound,
    });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

module.exports = {
  getGameInfos,
  createResult,
};
