const { Bet, User, GameRound } = require("../../models");
const { response } = require("../../utils/response.js");
const { sequelize } = require("../../models");
const {
  createBetSchema,
  updateBetSchema,
} = require("../../validations/bet.validation.js");

const createBet = async (req, res) => {
  try {
    const { error, value } = createBetSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);
    const bet = await Bet.create(value);
    response(res, 201, true, "Bet created successfully", { bet });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const updateBet = async (req, res) => {
  try {
    const { error, value } = updateBetSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const bet = await Bet.findByPk(req.params.id);
    if (!bet) return response(res, 404, false, "Bet not found");

    await bet.update(value);
    response(res, 200, true, "Bet updated successfully", { bet });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const getBets = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;
    const offset = (page - 1) * limit;

    const bets = await Bet.findAndCountAll({
      limit,
      offset,
      order: [["id", "DESC"]],
      include: [
        {
          model: User,
          as: "user"
        },
        {
          model: GameRound,
          as: "gameround"
        },
      ],
    });

    response(res, 200, true, "Bets fetched successfully", {
      bets: bets.rows,
      pagination: {
        total: bets.count,
        page,
        limit,
        totalPages: Math.ceil(bets.count / limit),
      },
    });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getBet = async (req, res) => {
  try {
    const bet = await Bet.findByPk(req.params.id, {
        include: [
        {
          model: User,
          as: "user"
        },
        {
          model: GameRound,
          as: "gameround"
        },
      ],
    });
    if (!bet) return response(res, 404, false, "Bet not found");

    response(res, 200, true, "Bet fetched successfully", { bet });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const deleteBet = async (req, res) => {
  try {
    const bet = await Bet.findByPk(req.params.id);
    if (!bet) return response(res, 404, false, "Bet not found");

    await bet.destroy();

    response(res, 200, true, "Bet deleted successfully");
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getBetLimitRange = async (req, res) => {
  try {
    const userId = req.params.id || req.query.user_id;
    if (!userId) return response(res, 400, false, "user_id is required");

    const query = `
      SELECT
        g.id AS id,
        g.name AS game_name,
        g.type AS game_eng_name,
        rr.name AS bet_name,
        rr.key AS bet_eng_name,
        COALESCE(rl.min_bet, 0) AS game_min_bet,
        COALESCE(rl.max_bet, 0) AS game_max_bet,
        COALESCE(rrl.min_bet, rl.min_bet, 0) AS result_min_bet,
        COALESCE(rrl.max_bet, rl.max_bet, 0) AS result_max_bet
      FROM userratelimits AS url
      JOIN ratelimits AS rl 
        ON url.rate_limit_id = rl.id 
      JOIN games AS g 
        ON rl.game_id = g.id 
      LEFT JOIN resultratelimits AS rrl 
        ON rrl.rate_limit_id = rl.id 
      LEFT JOIN results AS rr 
        ON rrl.result_id = rr.id 
      WHERE url.user_id = :userId
      ORDER BY g.id, rr.id
    `;

 const betLimitRanges = await sequelize.query(query, {
  replacements: { userId },
  type: sequelize.QueryTypes.SELECT,
});


    return response(res, 200, true, "Bet limit ranges fetched successfully",{betLimitRanges,});

  } catch (error) {
    return response(res, 500, false, "Server error", { error: error.message });
  }
};

const getUpperLevelAgentRangeLimit = async (req, res) => {
  try {
    const { creator_account } = req.params;
    if (!creator_account) 
      return response(res, 400, false, "creator_account is required");

    const query = `
      SELECT 
          url.id,
          g.id AS game_id,
          u.account AS account,
          g.name AS game_name,
          g.type AS game_eng_name,
          rl.id AS rate_limit_id,
          CONCAT(rl.min_bet, '-', rl.max_bet) AS bet_range 
      FROM userratelimits AS url 
      JOIN users AS u ON u.id = url.user_id 
      JOIN ratelimits AS rl ON rl.id = url.rate_limit_id 
      JOIN games AS g ON g.id = rl.game_id 
      WHERE u.account = :creator_account
      ORDER BY g.name ASC, rl.min_bet ASC
    `;

    const agentBetLimitRanges = await sequelize.query(query, {
      replacements: { creator_account },
      type: sequelize.QueryTypes.SELECT,
    });

    return response(res, 200, true, "UpperLevelAgentRateLimit ranges fetched successfully", {
      agentBetLimitRanges,
    });
  } catch (error) {
    return response(res, 500, false, "Server error", { error: error.message });
  }
};

module.exports = {
  createBet,
  updateBet,
  getBets,
  getBet,
  deleteBet,
  getBetLimitRange,
  getUpperLevelAgentRangeLimit
};
