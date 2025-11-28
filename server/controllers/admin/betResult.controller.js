const { BetResult, Result, Bet, sequelize, User } = require("../../models");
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

const getBetResultsByUserId = async (req, res) => {
  try {
    const { account, startDate, endDate } = req.query;
    let whereClauses = [];
    let replacements = {};
    if (startDate && endDate) {
      whereClauses.push(`br.createdAt BETWEEN :startDate AND :endDate`);
      replacements.startDate = startDate + " 00:00:00";
      replacements.endDate = endDate + " 23:59:59";
    }
    if (account) {
      const user = await User.findOne({ where: { account } });
 
      if (!user) return response(res, 404, false, "User not found");
 
      whereClauses.push(`b.user_id = :userId`);
      replacements.userId = user.id;
    }
    const whereSQL = whereClauses.length
      ? "WHERE " + whereClauses.join(" AND ")
      : "";
    const [dailyReports] = await sequelize.query(
      `SELECT
          DATE(br.createdAt) AS date,
          COALESCE(SUM(br.amount), 0) AS total_amount,
          COALESCE(SUM(CASE WHEN br.isBetted = TRUE THEN br.amount ELSE 0 END), 0) 
              AS valid_amount,
          COALESCE(SUM(CASE
              WHEN br.isBetted = 1 AND br.isWin = 1 THEN br.amount
              ELSE 0
            END), 0) AS win_total_amount,
            COALESCE(SUM(CASE
              WHEN br.isBetted = 1 AND br.isWin = 0 THEN br.amount
              ELSE 0
            END), 0) AS lose_total_amount
            FROM BetResults br
            LEFT JOIN Bets b ON br.bet_id = b.id
            ${whereSQL}
            GROUP BY DATE(br.createdAt)
            ORDER BY DATE(br.createdAt) DESC;
      `,
      { replacements }
    );
    response(res, 200, true, "Bet Result fetched successfully", { dailyReports });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

module.exports = {
  createBetResult,
  updateBetResult,
  getBetResults,
  getBetResult,
  deleteBetResult,
  getBetResultsByUserId
};