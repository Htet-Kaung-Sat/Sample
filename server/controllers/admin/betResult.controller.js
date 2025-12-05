const { BetResult, Result, Bet, sequelize, User, Role } = require("../../models");
const { response } = require("../../utils/response.js");
const { Op } = require("sequelize");
const {
  createBetResultSchema,
  updateBetResultSchema,
} = require("../../validations/betResult.validation.js");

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

const getDailyReports = async (req, res) => {
  try {
    const { startDate, endDate, customerAccount } = req.query;
    let whereClauses = [];
    let replacements = {};
    if (startDate && endDate) {
      whereClauses.push(`br.createdAt BETWEEN :startDate AND :endDate`);
      replacements.startDate = startDate + " 00:00:00";
      replacements.endDate = endDate + " 23:59:59";
    }
    if (customerAccount) {
      const users = await User.findAll({
        where: {
          [Op.or]: [
            { account: customerAccount },
            { creator_account: customerAccount }
          ]
        },
        attributes: ["id"]
      });
      if (!users || users.length === 0) {
        return response(res, 404, false, "User not found");
      }
      const userIds = users.map(u => u.id);
      whereClauses.push(`b.user_id IN (:userIds)`);
      replacements.userIds = userIds;
    } else {
    response(res, 200, true, "Bet Result fetched successfully",  {});
    }
    const whereSQL = whereClauses.length
      ? "WHERE " + whereClauses.join(" AND ")
      : "";
    const [dailyReports] = await sequelize.query(
      `
        SELECT
          DATE(br.createdAt) AS date,
          COALESCE(SUM(br.amount), 0) AS total_amount,
          COALESCE(
            SUM(
              CASE WHEN br.cancel_flg = FALSE
                THEN br.amount 
                ELSE 0 
              END
            ), 0
          ) AS valid_total_amount,
          0 AS wash_code_amount,
          COALESCE(
            SUM(
              CASE WHEN br.cancel_flg = FALSE AND br.settle_flg = TRUE
                THEN 
                  CASE WHEN br.win_lose_flg = TRUE 
                    THEN br.actual_win_lose_amount
                    ELSE -br.actual_win_lose_amount 
                  END
                ELSE 0
              END
            )
          ) AS win_lose_total_amount,
          0 AS wash_code_payment,
          0 AS total_win_lose
        FROM BetResults br
          LEFT JOIN Bets b 
            ON br.bet_id = b.id
        ${whereSQL}
        GROUP BY DATE(br.createdAt)
        ORDER BY DATE(br.createdAt) DESC;
      `,
      { replacements }
    );
    response(res, 200, true, "Bet Result fetched successfully",  { dailyReports });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

const getUserBetResultsbyDate  = async (req, res) => {
  try {
    const { customerAccount, startDate, endDate } = req.query;
    let whereClauses = [];
    let replacements = {};
    if (startDate && endDate) {
      whereClauses.push(`br.createdAt BETWEEN :startDate AND :endDate`);
      replacements.startDate = startDate + " 00:00:00";
      replacements.endDate = endDate + " 23:59:59";
    }
    if (customerAccount) {
      const user = await User.findOne({ where: { account: customerAccount  } });
      if (!user) return response(res, 404, false, "User not found");
      const roles = await Role.findAll({
        where: {
          name: { [Op.in]: ["agent", "member"] },
        },
      });
      if (!roles) return response(res, 404, false, "Role not found");
      const roleIds = roles.map(role => role.id);
      whereClauses.push(`u.creator_account = :creatorAccount AND u.role_id IN (:roleIds)`);
      replacements.creatorAccount = user.account;
      replacements.roleIds = roleIds;
    }
    const whereSQL = whereClauses.length
      ? "WHERE " + whereClauses.join(" AND ")
      : "";
    const [memberAgentResults] = await sequelize.query(
      `SELECT
          COALESCE(SUM(br.amount), 0) AS total_amount,
          COALESCE(SUM(CASE WHEN br.isBetted = TRUE THEN br.amount ELSE 0 END), 0) 
              AS valid_amount,
          COALESCE(SUM(CASE
              WHEN br.isBetted = 1 AND br.isWin = 1 AND br.settle_flg = 1 THEN br.actual_win_lose_amount
              ELSE 0
            END), 0) AS win_total_amount,
            COALESCE(SUM(CASE
              WHEN br.isBetted = 1 AND br.isWin = 0 AND br.settle_flg = 1 THEN br.actual_win_lose_amount
              ELSE 0
            END), 0) AS lose_total_amount
            FROM BetResults br
            LEFT JOIN Bets b ON br.bet_id = b.id
            LeFt JOIN users u ON b.user_id = u.id 
            ${whereSQL}
      `,
      { replacements }
    );
    response(res, 200, true, "Bet Result Summary fetched successfully", { memberAgentResults });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

const getAgentsAndSubAgentbyDate  = async (req, res) => {
  try {
    try {
    const { startDate, endDate, customerAccount, page, pageSize } = req.query;
    const limit = parseInt(pageSize) || 20;
    const offset = ((parseInt(page) || 1) - 1) * limit;
    let whereClauses = [];
    let replacements = {};
    let user_role;
    let query;
    replacements.limit = limit;
    replacements.offset = offset;
    if (startDate && endDate) {
      whereClauses.push(`br.createdAt BETWEEN :startDate AND :endDate`);
      replacements.startDate = startDate + " 00:00:00";
      replacements.endDate = endDate + " 23:59:59";
    }
    if (customerAccount) {
      const user = await User.findOne({ where: { account: customerAccount } });
      if (!user) return response(res, 404, false, "User not found");
      replacements.creatorAccount = user.account;
      user_role = user.role_id
    }
    const whereSQL = whereClauses.length
      ? "WHERE " + whereClauses.join(" AND ")
      : "";
      const role = await Role.findOne({ where: { name: "agent" } });
    if(user_role != 6){
      query = `SELECT
                      mg.account AS manager_account, mg.name AS manager_name, mg.creator_account AS creator_account,
                      COALESCE(SUM(br.amount), 0) AS total_amount,
                      COALESCE(SUM(CASE WHEN br.isBetted = 1 THEN br.amount ELSE 0 END), 0) AS valid_amount,
                      COALESCE(SUM(CASE WHEN br.isBetted = 1 AND br.isWin = 1 AND br.settle_flg = 1 THEN br.actual_win_lose_amount ELSE 0 END), 0) AS win_total_amount,
                      COALESCE(SUM(CASE WHEN br.isBetted = 1 AND br.isWin = 0 AND br.settle_flg = 1 THEN br.actual_win_lose_amount ELSE 0 END), 0) AS lose_total_amount
                  FROM users mg
                  LEFT JOIN bets b ON b.user_id = mg.id
                  LEFT JOIN betresults br ON br.bet_id = b.id
                   ${whereSQL} AND mg.account = :creatorAccount
                  GROUP BY mg.account
                  LIMIT :limit 
                  OFFSET :offset;`
    } else {
      query = `
                  WITH managers AS (
                      SELECT id, account, name, creator_account
                      FROM users
                      WHERE account = :creatorAccount OR creator_account = :creatorAccount
                        AND role_id = 6
                  ),
                  members AS (
                      SELECT m.id AS member_id, m.creator_account AS manager_account
                      FROM users m
                      WHERE m.role_id != 6
                        AND (m.creator_account = :creatorAccount OR m.creator_account IN (
                            SELECT account FROM managers WHERE account != :creatorAccount
                        ))
                  )
                  SELECT
                      mg.account AS manager_account, mg.name AS manager_name, mg.creator_account AS creator_account,
                      COALESCE(SUM(br.amount), 0) AS total_amount,
                      COALESCE(SUM(CASE WHEN br.isBetted = 1 THEN br.amount ELSE 0 END), 0) AS valid_amount,
                      COALESCE(SUM(CASE WHEN br.isBetted = 1 AND br.isWin = 1 AND br.settle_flg = 1 THEN br.actual_win_lose_amount ELSE 0 END), 0) AS win_total_amount,
                      COALESCE(SUM(CASE WHEN br.isBetted = 1 AND br.isWin = 0 AND br.settle_flg = 1 THEN br.actual_win_lose_amount ELSE 0 END), 0) AS lose_total_amount
                  FROM managers mg
                  LEFT JOIN members mb ON mb.manager_account = mg.account
                  LEFT JOIN bets b ON b.user_id = mb.member_id
                  LEFT JOIN betresults br ON br.bet_id = b.id
                   ${whereSQL}
                  GROUP BY mg.account
                  LIMIT :limit 
                  OFFSET :offset;`
    }
    const [agentSubAngentResults] = await sequelize.query(query,{ replacements });
    const totals = agentSubAngentResults[0] || {};
    const totalRows = totals.total_rows || 0;
    response(res, 200, true, "Bet Result Summary fetched successfully", { agentSubAngentResults,  
      pagination: {
        total: totalRows,
        page: parseInt(page) || 1,
        limit: limit,
        totalPages: Math.ceil(totalRows / limit),
      } });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

const getMembersBetsbyDate  = async (req, res) => {
  try {
    const { startDate, endDate, customerAccount, page, pageSize } = req.query;
    const limit = parseInt(pageSize) || 20;
    const offset = ((parseInt(page) || 1) - 1) * limit;
    let whereClauses = [];
    let replacements = {};
    replacements.limit = limit;
    replacements.offset = offset;
    if (startDate && endDate) {
      whereClauses.push(`br.createdAt BETWEEN :startDate AND :endDate`);
      replacements.startDate = startDate + " 00:00:00";
      replacements.endDate = endDate + " 23:59:59";
    }
    if (customerAccount) {
      const user = await User.findOne({ where: { account: customerAccount } });
      if (!user) return response(res, 404, false, "User not found");
      const roles = await Role.findAll({
        where: {
          name: { [Op.in]: ["agent", "member"] },
        },
      });
      if (!roles) return response(res, 404, false, "Role not found");
      const roleIds = roles.map(role => role.id);
      whereClauses.push(`u.creator_account = :creatorAccount AND u.role_id IN (:roleIds)`);
      replacements.creatorAccount = user.account;
      replacements.roleIds = roleIds;
    }
    const whereSQL = whereClauses.length
      ? "WHERE " + whereClauses.join(" AND ")
      : "";
    const [membersBets] = await sequelize.query(
      `SELECT
          u.account AS member_account_name,
          u.name AS member_name,
          COALESCE(SUM(br.amount), 0) AS total_amount,
          COALESCE(SUM(CASE WHEN br.isBetted = TRUE THEN br.amount ELSE 0 END), 0) 
              AS valid_amount,
          COALESCE(SUM(CASE
              WHEN br.isBetted = 1 AND br.isWin = 1 AND br.settle_flg = 1 THEN br.actual_win_lose_amount
              ELSE 0
            END), 0) AS win_total_amount,
            COALESCE(SUM(CASE
              WHEN br.isBetted = 1 AND br.isWin = 0 AND br.settle_flg = 1 THEN br.actual_win_lose_amount
              ELSE 0
            END), 0) AS lose_total_amount
            FROM BetResults br
            LEFT JOIN Bets b ON br.bet_id = b.id
            LeFt JOIN users u ON b.user_id = u.id 
            ${whereSQL}
            GROUP BY u.account, u.name
            ORDER BY u.account
            LIMIT :limit 
            OFFSET :offset;
      `,
      { replacements }
    );
    const totals = membersBets[0] || {};
    const totalRows = totals.total_rows || 0;
    response(res, 200, true, "Bet Result Summary fetched successfully", { membersBets, 
      pagination: {
        total: totalRows,
        page: parseInt(page) || 1,
        limit: limit,
        totalPages: Math.ceil(totalRows / limit),
      } });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

const getCodeLookUpData  = async (req, res) => {
  try{
    const {
      startDate, endDate, customerAccount, shoeSize, numberOfMouths, gameType, 
      deskNo, stateFlg, cancelFlg, recalculationFlg, settlementFlg, page, pageSize
    } = req.query;
    const limit = parseInt(pageSize) || 20;
    const offset = ((parseInt(page) || 1) - 1) * limit;
    let whereClauses = [];
    let replacements = {};
    replacements.limit = limit;
    replacements.offset = offset;
    const userRole = await Role.findOne({
      where: { id: req.user.role_id }
    });
    creatorAccount = userRole.name === 'sub_account' ? req.user.creator_account : req.user.account;
    replacements.creatorAccount = creatorAccount;
    if (startDate && endDate) {
      whereClauses.push(`br.createdAt BETWEEN :startDate AND :endDate`);
      replacements.startDate = startDate;
      replacements.endDate = endDate;
    }
    if(customerAccount) {
      replacements.customerAccount = customerAccount;
    }
    if(shoeSize) {
      replacements.shoeSize = shoeSize;
    }
    if(numberOfMouths) {
      replacements.numberOfMouths = numberOfMouths;
    }
    if(!isNaN(gameType)) {
      whereClauses.push(`g.id = :gameType`);
      replacements.gameType = gameType;
    }
    if(!isNaN(deskNo)) {
      whereClauses.push(`d.id = :deskNo`);
      replacements.deskNo = deskNo;
    }
    if(!isNaN(stateFlg)) {
      replacements.stateFlg = stateFlg;
    }
    if(!isNaN(cancelFlg)) {
      const isBettedFlg = cancelFlg !== '1';
      whereClauses.push(`br.isBetted = :isBettedFlg`);
      replacements.isBettedFlg = isBettedFlg;
    }
    if(!isNaN(recalculationFlg)) {
      replacements.recalculationFlg = recalculationFlg;
    }
    if(!isNaN(settlementFlg)) {
      whereClauses.push(`br.settle_flg = :settlementFlg`);
      replacements.settlementFlg = settlementFlg;
    }
    whereClauses.push(`u.creator_account = :creatorAccount AND role.name = 'member'`);
    const whereSQL = whereClauses.length
      ? "WHERE " + whereClauses.join(" AND ")
      : "";

    const [summaryResult] = await sequelize.query(
        `SELECT 
          SUM(br.amount) AS total_betting_amount,
          SUM(CASE 
            WHEN br.isBetted = 1 && br.settle_flg = 1 
              THEN br.amount 
              ELSE 0 
            END
          ) AS total_valid_amount,
          SUM(CASE 
            WHEN br.isBetted = 1 && br.settle_flg = 1 
              THEN CASE 
                WHEN br.isWin = 1 THEN br.actual_win_lose_amount
                ELSE -br.actual_win_lose_amount 
                END
              ELSE 0
            END
          ) AS total_win_loss_amount,
          COUNT(DISTINCT br.id) AS total_rows,
          SUM(0) AS total_commission
        FROM 
          BetResults br
          LEFT JOIN Transactions t ON t.bet_result_id = br.id
          LEFT JOIN Bets b ON br.bet_id = b.id
          LEFT JOIN GameRounds gr ON b.round_id = gr.id
          LEFT JOIN GameSessions gs ON gr.session_id = gs.id
          LEFT JOIN Desks d ON gs.desk_id = d.id
          LEFT JOIN Games g ON d.game_id = g.id
          LEFT JOIN Users u ON b.user_id = u.id
          LEFT JOIN Roles role ON u.role_id = role.id
        ${whereSQL}`,
        { replacements }
    );
    const totals = summaryResult[0] || {};
    const totalRows = totals.total_rows || 0;
    const [codeLookUps] = await sequelize.query(
      ` SELECT
          br.order_number AS order_number,
          u.account AS account_number,
          u.name AS real_name,
          d.name AS desk_name,
          0 AS bureau,
          r_bet.name AS bet_name,
          br.amount AS betting_amount,
          (CASE 
            WHEN br.isBetted = 1 && br.settle_flg = 1 
              THEN br.amount 
              ELSE 0 
            END
          ) AS valid_amount,
          0 AS commission,
          (CASE 
            WHEN br.isBetted = 1 && br.settle_flg = 1
              THEN CASE 
                WHEN br.isWin = 1 
                  THEN br.actual_win_lose_amount
                  ELSE -br.actual_win_lose_amount 
                END
              ELSE 0
            END
          ) AS win_loss_amount,
          t.after_amount AS remaining_amount,
          br.isWin AS win_loss_result,
          r_agg.round_results AS actual_round_results,
          br.createdAt AS betting_time,
          t.createdAt AS payment_time,
          b.ip_address AS ip_address,
          br.settle_flg AS bet_state,
          br.isBetted AS not_cancel
        FROM 
          BetResults br
          LEFT JOIN 
            Transactions t ON t.bet_result_id = br.id
          LEFT JOIN 
            Bets b ON br.bet_id = b.id
          LEFT JOIN 
            GameRounds gr ON b.round_id = gr.id
          LEFT JOIN 
            GameSessions gs ON gr.session_id = gs.id
          LEFT JOIN 
            Desks d ON gs.desk_id = d.id
          LEFT JOIN 
            Games g ON d.game_id = g.id
          LEFT JOIN 
            Results r_bet ON br.result_id = r_bet.id
          LEFT JOIN (
            SELECT
              rr.round_id,
              GROUP_CONCAT(r.name ORDER BY r.position SEPARATOR ', ') AS round_results
            FROM
              RoundResults rr
              JOIN
                Results r ON rr.result_id = r.id
            GROUP BY
              rr.round_id
          ) AS r_agg ON gr.id = r_agg.round_id
          LEFT JOIN 
            Users u ON b.user_id = u.id 
          LEFT JOIN 
            Roles role ON u.role_id = role.id
        ${whereSQL}
        GROUP BY 
          br.id
        ORDER BY 
          br.order_number DESC
        LIMIT :limit 
        OFFSET :offset;
      `,
      { replacements }
    );
    response(res, 200, true, "Bet Result Summary fetched successfully", { 
      code_look_up: codeLookUps,
      pagination: {
        total: totalRows,
        page: parseInt(page) || 1,
        limit: limit,
        totalPages: Math.ceil(totalRows / limit),
      },
      summary_result: summaryResult
    });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

module.exports = {
  getBetResults,
  getBetResult,
  createBetResult,
  updateBetResult,
  deleteBetResult,
  getDailyReports,
  getUserBetResultsbyDate,
  getAgentsAndSubAgentbyDate,
  getMembersBetsbyDate,
  getCodeLookUpData
};