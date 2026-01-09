const {
  Desk,
  Result,
  Bet,
  BetResult,
  User,
  GameRound,
  Transaction,
  sequelize,
} = require("../../models");
const { Sequelize } = require("sequelize");
const { v4: uuidv4 } = require("uuid");
const { response } = require("../../utils/response.js");
const {
  updateGameRoundSchema,
} = require("../../validations/gameRound.validation.js");

const getResultsByDesk = async (req, res) => {
  try {
    const desk = await Desk.findByPk(req.params.id);

    if (!desk) return response(res, 404, false, "Desk not found");

    const results = await Result.findAll({
      where: { game_id: desk.game_id, baccarat_type: desk.baccarat_type },
      order: [["position", "ASC"]],
    });

    response(res, 200, true, "Result fetched successfully", { results });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const createBetResult = async (req, res) => {
  const t = await sequelize.transaction({
    isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED,
  });

  try {
    const { last_round, ip_address, bets } = req.body;
    const user_id = req.user.id;

    if (!bets?.length) {
      throw new Error("Empty bet payload");
    }

    const user = await User.findByPk(user_id, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!user) {
      throw new Error("User not found");
    }

    const existingBet = await Bet.findOne({
      where: { round_id: last_round, user_id },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (existingBet) {
      const existingResults = await BetResult.count({
        where: { bet_id: existingBet.id },
        transaction: t,
      });

      if (existingResults > 0) {
        throw new Error("Bet already submitted for this round");
      }
    }

    const totalBetAmount = bets.reduce((sum, b) => sum + Number(b.amount), 0);

    if (user.balance < totalBetAmount) {
      throw new Error("Insufficient balance");
    }

    const bet =
      existingBet ||
      (await Bet.create(
        {
          round_id: last_round,
          user_id,
          ip_address,
        },
        { transaction: t }
      ));

    let runningBalance = Number(user.balance);

    for (const b of bets) {
      if (!b.result_id || !b.amount || b.amount <= 0) {
        throw new Error("Invalid bet payload");
      }

      const betResult = await BetResult.create(
        {
          order_number: uuidv4(),
          bet_id: bet.id,
          result_id: b.result_id,
          amount: b.amount,
          cancel_flg: false,
          settle_flg: false,
        },
        { transaction: t }
      );

      if (!betResult?.id) {
        throw new Error("Failed to create BetResult");
      }

      const afterAmount = runningBalance - b.amount;

      await Transaction.create(
        {
          bet_result_id: betResult.id,
          transaction_type: "betting",
          before_amount: runningBalance,
          after_amount: afterAmount,
        },
        { transaction: t }
      );

      runningBalance = afterAmount;
    }

    await user.update({ balance: runningBalance }, { transaction: t });

    await t.commit();

    return response(res, 200, true, "Bet placed successfully", {
      balance: runningBalance,
    });
  } catch (error) {
    await t.rollback();
    return response(res, 400, false, error.message);
  }
};

const updateBetResult = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { last_round, results } = req.body;
    const user_id = req.user.id;

    const bet = await Bet.findOne({
      where: { round_id: last_round, user_id },
      transaction: t,
    });

    if (!bet)
      return response(res, 404, false, "Bet not found for this round and user");

    const user = await User.findByPk(user_id, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    const bet_results = await BetResult.findAll({
      where: {
        bet_id: bet.id,
        cancel_flg: false,
      },
      include: [
        {
          model: Result,
          as: "result",
          attributes: ["ratio", "id"],
        },
      ],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    const transactions = await Transaction.findAll({
      where: { bet_result_id: bet_results.map((br) => br.id) },
      order: [["id", "ASC"]],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    const brById = new Map();
    for (const br of bet_results) brById.set(br.id, br);

    const incomingByResultId = new Map();
    for (const r of results) incomingByResultId.set(r.result_id, r);

    if (transactions.length === 0) {
      await t.commit();
      return response(res, 200, true, "No transactions found for this bet");
    }

    let runningBalance = Number(transactions[0].before_amount);

    for (let i = 0; i < transactions.length; i++) {
      const tr = transactions[i];
      const br = brById.get(tr.bet_result_id);

      if (!br) {
        if (Number(tr.before_amount) !== runningBalance) {
          await tr.update(
            { before_amount: runningBalance },
            { transaction: t }
          );
        }
        await tr.update({ after_amount: runningBalance }, { transaction: t });
        continue;
      }

      const incoming = incomingByResultId.get(br.result_id);

      if (!incoming) {
        if (Number(tr.before_amount) !== runningBalance) {
          await tr.update(
            { before_amount: runningBalance },
            { transaction: t }
          );
        }
        await tr.update({ after_amount: runningBalance }, { transaction: t });
        continue;
      }

      let actualAmount = 0;
      let transactionType = null;
      if (incoming.win_lose_flg === false) {
        actualAmount = Number(br.amount);
        transactionType = "lose";
        await br.update(
          {
            win_lose_flg: false,
            actual_win_lose_amount: actualAmount,
            settle_flg: true,
          },
          { transaction: t }
        );

        if (Number(tr.before_amount) !== runningBalance) {
          await tr.update(
            { before_amount: runningBalance },
            { transaction: t }
          );
        }

        const after = runningBalance - actualAmount;
        await tr.update(
          { transaction_type: transactionType, after_amount: after },
          { transaction: t }
        );

        runningBalance = after;
      } else {
        const ratio =
          br.result && br.result.ratio ? Number(br.result.ratio) : 0;
        actualAmount = Number(br.amount) * ratio;
        transactionType = "win";

        await br.update(
          {
            win_lose_flg: true,
            actual_win_lose_amount: actualAmount,
            settle_flg: true,
          },
          { transaction: t }
        );

        if (Number(tr.before_amount) !== runningBalance) {
          await tr.update(
            { before_amount: runningBalance },
            { transaction: t }
          );
        }

        const after = runningBalance + actualAmount;
        await tr.update(
          { transaction_type: transactionType, after_amount: after },
          { transaction: t }
        );

        runningBalance = after;
      }

      if (i + 1 < transactions.length) {
        const nextTr = transactions[i + 1];
        if (Number(nextTr.before_amount) !== runningBalance) {
          await nextTr.update(
            { before_amount: runningBalance },
            { transaction: t }
          );
        }
      }
    }

    await user.update({ balance: runningBalance }, { transaction: t });

    await t.commit();
    return response(
      res,
      200,
      true,
      "BetResult, Transactions and User Balance updated successfully"
    );
  } catch (error) {
    await t.rollback();
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const cancelBetResult = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { last_round } = req.body;
    const user_id = req.user.id;

    const bet = await Bet.findOne({
      where: { round_id: last_round, user_id },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!bet) {
      await t.rollback();
      return response(res, 200, true, "No bet found to cancel");
    }

    const betResults = await BetResult.findAll({
      where: { bet_id: bet.id, cancel_flg: false },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (betResults.length === 0) {
      await t.rollback();
      return response(res, 200, true, "No bet results to cancel");
    }

    const totalCancelAmount = betResults.reduce(
      (sum, br) => sum + Number(br.amount),
      0
    );

    const user = await User.findByPk(user_id, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    const beforeBalance = user.balance;
    const afterBalance = beforeBalance + totalCancelAmount;

    await BetResult.update(
      { cancel_flg: true },
      { where: { bet_id: bet.id }, transaction: t }
    );

    const allTransactions = await Transaction.findAll({
      where: { bet_result_id: betResults.map((br) => br.id) },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    for (const tr of allTransactions) {
      await tr.update(
        {
          transaction_type: "cancel",
          before_amount: afterBalance,
          after_amount: afterBalance,
        },
        { transaction: t }
      );
    }

    await user.update({ balance: afterBalance }, { transaction: t });

    await t.commit();
    return response(
      res,
      200,
      true,
      "Bet results cancelled and balance restored."
    );
  } catch (err) {
    await t.rollback();
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

const updateBetKey = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { last_round, result_id, new_result_id } = req.body;
    const user_id = req.user.id;

    const bet = await Bet.findOne({
      where: {
        round_id: last_round,
        user_id,
      },
      transaction: t,
    });

    if (!bet) {
      await t.rollback();
      return response(res, 200, false, "Bet not found");
    }

    const betResult = await BetResult.findOne({
      where: {
        bet_id: bet.id,
        result_id,
      },
      transaction: t,
    });

    if (!betResult) {
      await t.rollback();
      return response(res, 200, false, "Bet result not found");
    }

    await betResult.update({ result_id: new_result_id }, { transaction: t });

    await t.commit();

    return response(res, 200, true, "Bet Result updated successfully");
  } catch (err) {
    await t.rollback();
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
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

module.exports = {
  getResultsByDesk,
  createBetResult,
  updateBetResult,
  cancelBetResult,
  updateBetKey,
  updateGameRound,
};
