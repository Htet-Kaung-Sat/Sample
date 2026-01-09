const {
  Desk,
  Game,
  GameSession,
  GameRound,
  Result,
  RoundResult,
  NiuniuRound,
  NiuniuPlayerHand,
  Bet,
  BetResult,
  Transaction,
  User,
  sequelize,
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
  const t = await sequelize.transaction();
  try {
    const { round_id, result, game_id, baccarat_type, niu_value } = req.body;

    /* ------------------ Create RoundResult ------------------ */
    const resultKeys = result.split("|");
    const hasTie = resultKeys.includes("tie");
    const hasSuperSix =
      resultKeys.includes("supertwoSix") ||
      resultKeys.includes("superthreeSix");

    const resultRecords = await Result.findAll({
      where: {
        game_id,
        baccarat_type,
        key: resultKeys,
      },
      transaction: t,
    });

    if (!resultRecords.length) {
      await t.rollback();
      return response(res, 404, false, "No matching Result records found");
    }

    /* ------------------ Super 6 upgrade logic ------------------ */
    const hasSuperThreeSix = resultKeys.includes("superthreeSix");

    if (hasSuperThreeSix) {
      const superThreeSixResult = resultRecords.find(
        (r) => r.key === "superthreeSix"
      );

      if (superThreeSixResult) {
        const superTwoSixResult = await Result.findOne({
          where: {
            game_id,
            baccarat_type,
            key: "supertwoSix",
          },
          transaction: t,
        });

        if (superTwoSixResult) {
          const roundBets = await Bet.findAll({
            where: { round_id },
            attributes: ["id"],
            transaction: t,
          });

          const betIds = roundBets.map((b) => b.id);

          if (betIds.length) {
            await BetResult.update(
              {
                result_id: superThreeSixResult.id,
              },
              {
                where: {
                  bet_id: betIds,
                  result_id: superTwoSixResult.id,
                  cancel_flg: false,
                  settle_flg: false,
                },
                transaction: t,
              }
            );
          }
        }
      }
    }

    for (const r of resultRecords) {
      await RoundResult.create(
        {
          round_id,
          result_id: r.id,
        },
        { transaction: t }
      );
    }

    /* ------------------ Find all bets in round ------------------ */
    const bets = await Bet.findAll({
      where: { round_id },
      transaction: t,
    });

    /* ================= Net amount map ================= */
    const userNetMap = new Map();

    /* ------------------ Settlement process ------------------ */
    for (const bet of bets) {
      const user = await User.findByPk(bet.user_id, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!user) continue;

      let userWin = 0;
      let userLose = 0;

      const betResults = await BetResult.findAll({
        where: {
          bet_id: bet.id,
          cancel_flg: false,
          settle_flg: false,
        },
        include: [
          {
            model: Result,
            as: "result",
            attributes: ["id", "key", "ratio"],
          },
        ],
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!betResults.length) continue;

      const transactions = await Transaction.findAll({
        where: {
          bet_result_id: betResults.map((br) => br.id),
        },
        order: [["id", "ASC"]],
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!transactions.length) continue;

      let runningBalance = Number(transactions[0].before_amount);

      for (let i = 0; i < transactions.length; i++) {
        const tr = transactions[i];
        const br = betResults.find((b) => b.id === tr.bet_result_id);

        if (!br) continue;

        const resultKey = br.result?.key;

        const isTiePush =
          hasTie &&
          (resultKey === "banker" ||
            resultKey === "player" ||
            resultKey === "dragon" ||
            resultKey === "tiger");

        const isWin =
          !isTiePush && resultRecords.some((r) => r.id === br.result_id);

        let actualAmount = 0;
        let transactionType = null;

        const getNiuDoubleMultiplier = (niu) => {
          if (niu === 7) return 2;
          if (niu >= 8) return 3;
          return 1;
        };

        const isNiuDouble =
          resultKey &&
          [
            "banker1Double",
            "banker2Double",
            "banker3Double",
            "player1Double",
            "player2Double",
            "player3Double",
          ].includes(resultKey);

        let seat = null;
        if (resultKey?.startsWith("banker")) seat = "banker";
        if (resultKey?.startsWith("player1")) seat = "player1";
        if (resultKey?.startsWith("player2")) seat = "player2";
        if (resultKey?.startsWith("player3")) seat = "player3";

        const seatNiuValue = seat ? niu_value?.[seat] : null;

        const niuDoubleMultiplier =
          isNiuDouble && seatNiuValue
            ? getNiuDoubleMultiplier(seatNiuValue)
            : 1;

        if (isTiePush) {
          actualAmount = 0;
          transactionType = "tie";

          await br.update(
            {
              win_lose_flg: null,
              actual_win_lose_amount: 0,
              settle_flg: true,
            },
            { transaction: t }
          );

          await tr.update(
            {
              transaction_type: transactionType,
              before_amount: runningBalance,
              after_amount: runningBalance,
            },
            { transaction: t }
          );
        } else if (!isWin) {
          /* ------------------ LOSE ------------------ */
          let baseAmount = Number(br.amount);

          actualAmount = baseAmount * niuDoubleMultiplier;
          transactionType = "lose";
          userLose += actualAmount;

          await br.update(
            {
              win_lose_flg: false,
              actual_win_lose_amount: actualAmount,
              settle_flg: true,
            },
            { transaction: t }
          );

          const after = runningBalance - actualAmount;

          await tr.update(
            {
              transaction_type: transactionType,
              before_amount: runningBalance,
              after_amount: after,
            },
            { transaction: t }
          );

          runningBalance = after;
        } else {
          /* ------------------ WIN ------------------ */
          let ratio = br.result?.ratio ? Number(br.result.ratio) : 0;

          if (!niu_value && hasSuperSix && br.result?.key === "banker") {
            ratio = ratio / 2;
          }

          let baseWin = Number(br.amount) * ratio;

          actualAmount = baseWin * niuDoubleMultiplier;
          transactionType = "win";
          userWin += actualAmount;

          await br.update(
            {
              win_lose_flg: true,
              actual_win_lose_amount: actualAmount,
              settle_flg: true,
            },
            { transaction: t }
          );

          const after = runningBalance + actualAmount;

          await tr.update(
            {
              transaction_type: transactionType,
              before_amount: runningBalance,
              after_amount: after,
            },
            { transaction: t }
          );

          runningBalance = after;
        }

        if (i + 1 < transactions.length) {
          await transactions[i + 1].update(
            { before_amount: runningBalance },
            { transaction: t }
          );
        }
      }

      await user.update({ balance: runningBalance }, { transaction: t });

      userNetMap.set(user.id, {
        user_id: user.id,
        win_amount: userWin,
        lose_amount: userLose,
        net_amount: userWin - userLose,
      });
    }

    /* ------------------ Finish Round ------------------ */
    const currentRound = await GameRound.findByPk(round_id, {
      transaction: t,
    });

    currentRound.status = "finished";
    await currentRound.save({ transaction: t });

    const newRound = await GameRound.create(
      {
        session_id: currentRound.session_id,
        round_no: currentRound.round_no + 1,
        status: "active",
      },
      { transaction: t }
    );

    await t.commit();
    response(res, 201, true, "Round settled successfully", {
      finishedRound: currentRound,
      newRound,
      userNetAmounts: Array.from(userNetMap.values()),
    });
  } catch (err) {
    await t.rollback();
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

    for (const p of players) {
      await NiuniuPlayerHand.create({
        niuniu_round_id: niuniuRound.id,
        player_position: p.position,
        cards: p.cards.join(","),
        niu_value: p.niu_value,
        result: p.result,
        multiplier: p.multiplier,
      });
    }

    response(res, 201, true, "Niuniu result created successfully");
  } catch (error) {
    console.error("Create Niuniu Result Error:", error);
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getNiuniuResultsByDesk = async (req, res) => {
  try {
    const { desk_id } = req.params;

    const session = await GameSession.findOne({
      where: {
        desk_id,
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

const finishGameSession = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { desk_id } = req.params;

    const desk = await Desk.findByPk(desk_id, { transaction: t });
    if (!desk) {
      await t.rollback();
      return response(res, 404, false, "Desk not found");
    }

    const activeSession = await GameSession.findOne({
      where: {
        desk_id,
        status: "active",
      },
      transaction: t,
    });

    if (!activeSession) {
      await t.rollback();
      return response(res, 400, false, "No active session found");
    }

    await GameSession.update(
      {
        status: "finished",
        end_time: new Date(),
      },
      {
        where: { id: activeSession.id },
        transaction: t,
      }
    );

    const lastRound = await GameRound.findOne({
      where: { session_id: activeSession.id },
      order: [["round_no", "DESC"]],
      transaction: t,
    });

    if (lastRound && lastRound.status !== "finished") {
      await GameRound.update(
        { status: "finished" },
        { where: { id: lastRound.id }, transaction: t }
      );
    }

    const lastSessionNo = await GameSession.max("session_no", {
      where: { desk_id },
      transaction: t,
    });

    const newSession = await GameSession.create(
      {
        desk_id,
        user_id: req.user.id,
        session_no: (lastSessionNo || 0) + 1,
        status: "active",
        start_time: new Date(),
      },
      { transaction: t }
    );

    const newRound = await GameRound.create(
      {
        session_id: newSession.id,
        round_no: 1,
        status: "active",
      },
      { transaction: t }
    );

    await t.commit();

    return response(
      res,
      200,
      true,
      "Session finished and new session created",
      {
        oldSessionId: activeSession.id,
        newSession,
        newRound,
      }
    );
  } catch (error) {
    await t.rollback();
    return response(res, 500, false, "Server error", {
      error: error.message,
    });
  }
};

const invalidGame = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { round_id } = req.body;

    if (!round_id) {
      await t.rollback();
      return response(res, 400, false, "round_id is required");
    }

    const bets = await Bet.findAll({
      where: { round_id },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    /* ================= NO BETS ================= */
    if (!bets.length) {
      const round = await GameRound.findByPk(round_id, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!round) {
        await t.rollback();
        return response(res, 404, false, "Round not found");
      }

      round.status = "active";
      await round.save({ transaction: t });

      await t.commit();
      return response(res, 200, true, "Round reset successfully (no bets)");
    }

    /* ================= GROUP BY USER ================= */
    const userRollbackMap = new Map();

    for (const bet of bets) {
      const betResults = await BetResult.findAll({
        where: { bet_id: bet.id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      for (const br of betResults) {
        const transactions = await Transaction.findAll({
          where: { bet_result_id: br.id },
          order: [["id", "ASC"]],
          transaction: t,
          lock: t.LOCK.UPDATE,
        });

        if (!transactions.length) continue;

        const earliestTx = transactions[0];

        if (!userRollbackMap.has(bet.user_id)) {
          userRollbackMap.set(bet.user_id, earliestTx.before_amount);
        }

        /* delete transactions */
        await Transaction.destroy({
          where: { bet_result_id: br.id },
          transaction: t,
        });
      }

      await BetResult.destroy({
        where: { bet_id: bet.id },
        transaction: t,
      });
    }

    /* ================= RESTORE USER BALANCE (ONCE) ================= */
    for (const [userId, originalBalance] of userRollbackMap.entries()) {
      await User.update(
        { balance: originalBalance },
        {
          where: { id: userId },
          transaction: t,
        }
      );
    }

    /* ================= CLEAN UP ================= */
    await Bet.destroy({ where: { round_id }, transaction: t });
    await RoundResult.destroy({ where: { round_id }, transaction: t });

    const round = await GameRound.findByPk(round_id, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (round) {
      round.status = "active";
      await round.save({ transaction: t });
    }

    await t.commit();
    response(res, 200, true, "Game invalidated and rolled back correctly");
  } catch (err) {
    await t.rollback();
    response(res, 500, false, "Server error", { error: err.message });
  }
};

module.exports = {
  getGameInfos,
  createResult,
  createNiuniuResult,
  getNiuniuResultsByDesk,
  finishGameSession,
  invalidGame,
};
