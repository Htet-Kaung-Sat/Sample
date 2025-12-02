const {
  Desk,
  Result,
  Bet,
  BetResult,
  User,
  Transaction,
} = require("../../models");
const sequelize = require("../../models").sequelize;
const { response } = require("../../utils/response.js");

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
  try {
    const { result_id, amount, last_round, ip_address } = req.body;
    const user_id = req.user.id;

    let bet = await Bet.findOne({
      where: { round_id: last_round, user_id },
    });

    if (!bet) {
      bet = await Bet.create({
        round_id: last_round,
        user_id,
        ip_address,
      });
    }

    let betResult = await BetResult.findOne({
      where: {
        bet_id: bet.id,
        result_id,
        isBetted: true,
      },
    });

    if (betResult) {
      betResult.amount += amount;
      await betResult.save();
    } else {
      await BetResult.create({
        bet_id: bet.id,
        result_id,
        amount,
        isBetted: true,
      });
    }

    response(res, 200, true, "Bet result saved successfully");
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: err.message });
  }
};

const updateBetResult = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { result_id, last_round, is_win, amount } = req.body;
    const user_id = req.user.id;

    const bet = await Bet.findOne({
      where: { round_id: last_round, user_id },
      transaction: t,
    });

    if (!bet) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Bet not found for this round and user",
      });
    }

    const bet_result = await BetResult.findOne({
      where: { bet_id: bet.id, result_id, isBetted: true },
      transaction: t,
    });

    if (!bet_result) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Bet result not found",
      });
    }

    bet_result.actual_win_lose_amount = amount;
    bet_result.isWin = is_win;
    bet_result.settle_flg = true;
    await bet_result.save({ transaction: t });

    const user = await User.findByPk(user_id, { transaction: t });
    const beforeAmount = user.balance;

    if (is_win) {
      user.balance += amount;
    } else {
      user.balance -= amount;
    }
    await user.save({ transaction: t });

    await Transaction.create(
      {
        bet_result_id: bet_result.id,
        transaction_type: is_win ? "WIN" : "LOSE",
        before_amount: beforeAmount,
        after_amount: user.balance,
      },
      { transaction: t }
    );

    await t.commit();

    return res.json({
      success: true,
      message: "Bet result updated successfully",
      data: { bet_result, userBalance: user.balance },
    });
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

const cancelBetResult = async (req, res) => {
  try {
    const { last_round } = req.body;
    const user_id = req.user.id;

    const bet = await Bet.findOne({
      where: { round_id: last_round, user_id },
    });

    if (!bet) {
      return response(res, 200, true, "No bet found to cancel");
    }

    await BetResult.update({ isBetted: false }, { where: { bet_id: bet.id } });

    return response(res, 200, true, "Bet result cancelled successfully");
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: err.message });
  }
};

module.exports = {
  getResultsByDesk,
  createBetResult,
  updateBetResult,
  cancelBetResult,
};
