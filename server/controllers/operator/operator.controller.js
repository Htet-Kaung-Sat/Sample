const {
  Desk,
  Game,
  GameSession,
  GameRound,
  Result,
  RoundResult,
  NiuniuRound,
  NiuniuPlayerHand,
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

const createNiuniuResult = async (req, res) => {
  try {
    const {
      round_id,
      banker_cards,
      banker_niu_value,
      banker_multiplier,
      players,
    } = req.body;

    const gameRound = await GameRound.findByPk(round_id);
    if (!gameRound) {
      return response(res, 404, false, "Game round not found");
    }

    const niuniuRound = await NiuniuRound.create({
      game_round_id: round_id,
      banker_cards: banker_cards.join(","),
      banker_niu_value,
      banker_multiplier,
    });

    const playerRecords = [];

    for (const p of players) {
      const record = await NiuniuPlayerHand.create({
        niuniu_round_id: niuniuRound.id,
        player_position: p.position,
        cards: p.cards.join(","),
        niu_value: p.niu_value,
        result: p.result,
        multiplier: p.multiplier,
      });

      playerRecords.push(record);
    }

    gameRound.status = "finished";
    await gameRound.save();

    const newRound = await GameRound.create({
      session_id: gameRound.session_id,
      round_no: gameRound.round_no + 1,
      status: "active",
    });

    response(res, 201, true, "Niuniu result created successfully", {
      niuniuRound,
      players: playerRecords,
      finishedRound: gameRound,
      newRound,
    });
  } catch (error) {
    console.error("Create Niuniu Result Error:", error);
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getNiuniuResultsByDesk = async (req, res) => {
  try {
    const { deskId } = req.params;

    const session = await GameSession.findOne({
      where: {
        desk_id: deskId,
        status: "active",
      },
    });

    if (!session) {
      return response(res, 404, false, "No active game session found");
    }

    const rounds = await GameRound.findAll({
      where: {
        session_id: session.id,
        status: "finished",
      },
      attributes: ["id"],
    });

    if (!rounds.length) {
      return response(res, 200, true, "No niuniu results", {
        niuniuResults: [],
        winCount: { player1: 0, player2: 0, player3: 0 },
      });
    }

    const roundIds = rounds.map((r) => r.id);

    const niuniuRounds = await NiuniuRound.findAll({
      where: {
        game_round_id: roundIds,
      },
      raw: true,
    });

    if (!niuniuRounds.length) {
      return response(res, 200, true, "No niuniu results", {
        niuniuResults: [],
        winCount: { player1: 0, player2: 0, player3: 0 },
      });
    }

    const niuniuRoundIds = niuniuRounds.map((n) => n.id);

    const playerHands = await NiuniuPlayerHand.findAll({
      where: {
        niuniu_round_id: niuniuRoundIds,
      },
      raw: true,
    });

    let winCount = {
      player1: 0,
      player2: 0,
      player3: 0,
    };

    const niuniuResults = niuniuRounds.map((niu) => {
      const hands = playerHands.filter((h) => h.niuniu_round_id === niu.id);

      const result = {
        banker: niu.banker_niu_value === 0 ? "N" : niu.banker_niu_value,
        player1: null,
        player2: null,
        player3: null,
        player1Win: false,
        player2Win: false,
        player3Win: false,
      };

      hands.forEach((hand) => {
        const niuValue = hand.niu_value === 0 ? "N" : hand.niu_value;
        const isWin = hand.result === "win";

        if (hand.player_position === "player1") {
          result.player1 = niuValue;
          result.player1Win = isWin;
          if (isWin) winCount.player1++;
        }

        if (hand.player_position === "player2") {
          result.player2 = niuValue;
          result.player2Win = isWin;
          if (isWin) winCount.player2++;
        }

        if (hand.player_position === "player3") {
          result.player3 = niuValue;
          result.player3Win = isWin;
          if (isWin) winCount.player3++;
        }
      });

      return result;
    });

    return response(res, 200, true, "Niuniu results fetched successfully", {
      niuniuResults,
      winCount,
    });
  } catch (error) {
    console.error("Get Niuniu Results Error:", error);
    response(res, 500, false, "Server error", { error: error.message });
  }
};

module.exports = {
  getGameInfos,
  createResult,
  createNiuniuResult,
  getNiuniuResultsByDesk,
};
