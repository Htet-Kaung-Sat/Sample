const { BetResult, Result, Bet, sequelize, User, Role, GameRound, GameSession, Desk, } = require("../../models/index.js");
const { response } = require("../../utils/response.js");
const { Op } = require("sequelize");
const {
  createBetResultSchema,
  updateBetResultSchema,
} = require("../../validations/betResult.validation.js");
const { getAllHierarchyMembers, getAllHierarchyAgents, getAllHierarchyUsers } = require("../../utils/common.js");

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

const getCodeLookUps = async (req, res) => {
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
    const creatorAccount = userRole.name === 'sub_account' ? req.user.creator_account : req.user.account;
    replacements.creatorAccount = creatorAccount;
    if (startDate && endDate) {
      whereClauses.push(`br.createdAt BETWEEN :startDate AND :endDate`);
      replacements.startDate = startDate;
      replacements.endDate = endDate;
    }
    if(customerAccount) {
      let allUsers = await getAllHierarchyMembers(creatorAccount);
      const user = await User.findOne({
        where: {
          account: customerAccount,
          id: { 
            [Op.in]: allUsers 
          } 
        },
      });
      if (!user) {
        return response(res, 403, false, "查无资料");
      } else {
        whereClauses.push(`u.account = :customerAccount`);
        replacements.customerAccount = customerAccount;
      }
    }
    if(shoeSize) {
      whereClauses.push(`gs.session_no = :shoeSize`);
      replacements.shoeSize = shoeSize;
    }
    if(numberOfMouths) {
      whereClauses.push(`gr.round_no = :numberOfMouths`);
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
    if(!isNaN(cancelFlg)) {
      whereClauses.push(`br.cancel_flg = :cancelFlg`);
      replacements.cancelFlg = cancelFlg;
    }
    if(!isNaN(recalculationFlg)) {
      replacements.recalculationFlg = recalculationFlg;
    }
    if(!isNaN(settlementFlg)) {
      whereClauses.push(`br.settle_flg = :settlementFlg`);
      replacements.settlementFlg = settlementFlg;
    }
    let allUsers = await getAllHierarchyMembers(creatorAccount);
    whereClauses.id = {
      [Op.in]: allUsers
    }
    const whereSQL = whereClauses.length
      ? "WHERE " + whereClauses.join(" AND ")
      : "";
    const [summaryResult] = await sequelize.query(
      `SELECT 
        COALESCE(SUM(br.amount), 0) AS total_betting_amount,
        COALESCE(
          SUM(
            CASE WHEN br.cancel_flg = FALSE && br.settle_flg = TRUE 
              THEN br.amount 
              ELSE 0 
            END
          ), 0
        ) AS total_valid_amount,
        COALESCE(
          SUM(
            CASE WHEN br.cancel_flg = FALSE && br.settle_flg = TRUE && br.win_lose_flg IS NOT NULL
              THEN 
                CASE WHEN br.win_lose_flg = TRUE 
                  THEN br.actual_win_lose_amount
                  ELSE -br.actual_win_lose_amount 
                END
              ELSE 0
            END
          ), 0
        ) AS total_win_loss_amount,
        COALESCE(COUNT(DISTINCT br.id), 0) AS total_rows,
        COALESCE(
          SUM(
            CASE 
              WHEN br.cancel_flg = FALSE AND br.settle_flg = TRUE AND d.name NOT LIKE '%N%' AND d.name != 'G20' THEN
                CASE 
                  WHEN u.bonus_type = 'single' AND br.win_lose_flg = FALSE 
                    THEN (br.actual_win_lose_amount * (u.bonus_rate / 100))
                  WHEN u.bonus_type = 'both' AND br.win_lose_flg IS NOT NULL
                    THEN (br.actual_win_lose_amount * (u.bonus_rate / 100))
                  ELSE 0 
                END
              ELSE 0 
            END
          ), 0
        ) AS total_commission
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
          CONCAT(gs.session_no, '_', gr.round_no) AS bureau,
          r_bet.name AS bet_name,
          COALESCE(br.amount, 0) AS betting_amount,
          (
            CASE WHEN br.cancel_flg = FALSE && br.settle_flg = TRUE 
              THEN br.amount 
              ELSE 0 
            END
          ) AS valid_amount,
          COALESCE(
            CASE 
              WHEN br.cancel_flg = FALSE AND br.settle_flg = TRUE AND d.name NOT LIKE '%N%' AND d.name != 'G20' THEN
                CASE 
                  WHEN u.bonus_type = 'single' AND br.win_lose_flg = FALSE 
                    THEN (br.actual_win_lose_amount * (u.bonus_rate / 100))
                  WHEN u.bonus_type = 'both' AND br.win_lose_flg IS NOT NULL
                    THEN (br.actual_win_lose_amount * (u.bonus_rate / 100))
                  ELSE 0 
                END
              ELSE 0 
            END
          ) AS commission,
          COALESCE(
            (
              CASE WHEN br.cancel_flg = FALSE && br.settle_flg = TRUE AND br.win_lose_flg IS NOT NULL
                THEN CASE 
                  WHEN br.win_lose_flg = TRUE 
                    THEN br.actual_win_lose_amount
                    ELSE -br.actual_win_lose_amount 
                  END
                ELSE 0
              END
            ), 0
          ) AS win_loss_amount,
          t.after_amount AS remaining_amount,
          br.win_lose_flg AS win_loss_result,
          r_agg.round_results AS actual_round_results,
          br.createdAt AS betting_time,
          t.updatedAt AS payment_time,
          b.ip_address AS ip_address,
          br.settle_flg AS bet_state,
          br.cancel_flg AS cancel_flg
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
    response(res, 200, true, "Code Lookup Reports fetched successfully", { 
      codeLookups: codeLookUps,
      pagination: {
        total: totalRows,
        page: parseInt(page) || 1,
        limit: limit,
        totalPages: Math.ceil(totalRows / limit),
      },
      summaryResult: summaryResult
    });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

const getSummaryReports = async (req, res) => {
  try {
    let isMember = false;
    let actualUser = {};
    let loginUserAccount = "";
    let whereClauses = [];
    let replacements = {};
    const { startDate, endDate, targetAccount } = req.query;
    const userRole = await Role.findOne({
      where: { id: req.user.role_id }
    });
    if (userRole.name === 'sub_account') {
      const loginMainUser = await User.findOne({
        where: { account: req.user.creator_account }
      });
      actualUser = loginMainUser
      loginUserAccount = loginMainUser.account;
    } else {
      actualUser = req.user
      loginUserAccount = req.user.account;
    }
    let allUsers = await getAllHierarchyUsers(loginUserAccount);
    if (targetAccount && targetAccount !== loginUserAccount) {
      const user = await User.findOne({
        where: {
          account: targetAccount,
          id: { 
            [Op.in]: allUsers 
          } 
        },
        include: [{ model: Role, as: "role" }],
      });
      if (!user) {
        return response(res, 403, false, "查无资料");
      } else {
        if(user.role.name === 'member') {
          isMember = true;
        }
        actualUser = user;
      }
    }
    if(isMember) {
      const totalData = [{ 
        total_amount: 0, 
        valid_total_amount: 0, 
        wash_code_amount: 0, 
        win_lose_total_amount: 0,
        wash_code_payment: 0,
        total_win_lose: 0
      }]
      const summaryReports = [{
        id: actualUser?.id,
        account: actualUser?.account,
        real_name: actualUser?.nick_name,
        name: actualUser?.name,
        remaining_amount: 0,
        total_balance: actualUser?.balance,
        total_amount: 0,
        valid_total_amount: 0,
        wash_code_amount: 0,
        win_lose_total_amount: 0,
        washing_ratio: 0,
        wash_code_payment: 0,
        actual_win_lose: 0,
        account_for: 0,
        divided_into: 0,
        share: 0,
        superior_divide: 0,
        action: false
      }];
      response(res, 200, true, "Summary Reports fetched successfully", { 
        totalData: totalData,
        summaryReports: summaryReports,
        directMembers: []
      });
    } else {
      const relatedMembers = await getAllHierarchyMembers(actualUser.account)
      if(relatedMembers && relatedMembers.length > 0) {
        whereClauses.push(`b.user_id IN (:relatedMembers)`);
        replacements.relatedMembers = relatedMembers;
      }
      if (startDate && endDate) {
        dateCondition = "AND gs.start_time BETWEEN :startDate AND :endDate";
        dateCondition2 = "AND ABD.start_time BETWEEN :startDate AND :endDate";
        replacements.startDate = startDate;
        replacements.endDate = endDate;
      }
      const whereSQL = whereClauses.length
        ? "WHERE " + whereClauses.join(" AND ")
        : "";
      const [totalData] = await sequelize.query(
        `SELECT 
          COALESCE(
            SUM(
              CASE WHEN br.cancel_flg = TRUE OR (br.cancel_flg = FALSE AND br.settle_flg = TRUE)
                THEN br.amount 
                ELSE 0 
              END
            ), 0
          ) AS total_amount,
          COALESCE(
            SUM(
              CASE WHEN br.cancel_flg = FALSE && br.settle_flg = TRUE 
                THEN br.amount 
                ELSE 0 
              END
            ), 0
          ) AS valid_total_amount,
          COALESCE(SUM(0), 0) AS wash_code_amount,
          COALESCE(
            SUM(
              CASE WHEN br.cancel_flg = FALSE && br.settle_flg = TRUE
                THEN 
                  CASE WHEN br.win_lose_flg = TRUE 
                    THEN br.actual_win_lose_amount
                    ELSE -br.actual_win_lose_amount 
                  END
                ELSE 0
              END
            ), 0
          ) AS win_lose_total_amount,
          COALESCE(SUM(0), 0) AS wash_code_payment,
          COALESCE(SUM(0), 0) AS total_win_lose
        FROM 
          BetResults br
          INNER JOIN Bets b 
            ON br.bet_id = b.id
          INNER JOIN GameRounds gr 
            ON b.round_id = gr.id
          INNER JOIN GameSessions gs 
            ON gr.session_id = gs.id
            ${dateCondition}
          INNER JOIN Users u 
            ON b.user_id = u.id
        ${whereSQL}`,
        { replacements }
      );
      const agents = await getAllHierarchyAgents(actualUser.account)
      const actualAccount = actualUser.account
      replacements.agents = agents
      replacements.actualAccount = actualAccount
      const [summaryReports] = await sequelize.query(
        ` WITH RECURSIVE Hierarchy AS ( 
            SELECT
              u.id
              , u.account
              , u.creator_account
              , u.account AS reporting_agent_account 
            FROM
              users u 
            WHERE
              u.id IN (:agents) 
            UNION ALL 
            SELECT
              u.id
              , u.account
              , u.creator_account
              , p.reporting_agent_account 
            FROM
              users u 
              INNER JOIN Hierarchy p 
                ON u.creator_account = p.account
          ) 
          , AgentBettingData AS ( 
            SELECT
              B.user_id
              , GS.start_time
              , BR.amount AS raw_amount
              , BR.cancel_flg
              , BR.settle_flg
              , BR.win_lose_flg
              , BR.actual_win_lose_amount 
            FROM
              betresults BR 
              INNER JOIN bets B 
                ON BR.bet_id = B.id 
              INNER JOIN gamerounds GR 
                ON B.round_id = GR.id 
              INNER JOIN gamesessions GS 
                ON GR.session_id = GS.id
          ) 
          SELECT
            T.account
            , T.nick_name AS real_name
            , T.name
            , T.creator_account
            , 0 AS remaining_amount
            , T.balance AS total_balance
            , COALESCE( 
              SUM( 
                  CASE WHEN ABD.cancel_flg = TRUE OR (ABD.cancel_flg = FALSE AND ABD.settle_flg = TRUE) 
                    THEN ABD.raw_amount 
                    ELSE 0 
                  END
              ), 0
            ) AS total_amount
            , COALESCE( 
              SUM( 
                  CASE WHEN ABD.cancel_flg = FALSE AND ABD.settle_flg = TRUE 
                    THEN ABD.raw_amount 
                    ELSE 0 
                  END
              ), 0
            ) AS valid_total_amount
            , COALESCE(SUM(0), 0) AS wash_code_amount
            , COALESCE( 
              SUM( 
                CASE WHEN ABD.cancel_flg = FALSE AND ABD.settle_flg = TRUE 
                  THEN CASE WHEN ABD.win_lose_flg = TRUE 
                    THEN ABD.actual_win_lose_amount 
                    ELSE - ABD.actual_win_lose_amount 
                  END 
                  ELSE 0 
                END
              ), 0
            ) AS win_lose_total_amount
            , COALESCE(SUM(0), 0) AS washing_ratio
            , COALESCE(SUM(0), 0) AS wash_code_payment
            , COALESCE(SUM(0), 0) AS actual_win_lose
            , COALESCE(SUM(0), 0) AS account_for
            , COALESCE(SUM(0), 0) AS divided_into
            , COALESCE(SUM(0), 0) AS share
            , COALESCE(SUM(0), 0) AS superior_divide
            , T.account != :actualAccount AS action 
          FROM
            users T 
            LEFT JOIN Hierarchy AH 
              ON T.account = AH.reporting_agent_account 
            LEFT JOIN AgentBettingData ABD 
              ON AH.id = ABD.user_id 
              ${dateCondition2}
          WHERE
            T.role_id = (SELECT id FROM roles WHERE name = 'agent') 
            AND T.id IN (:agents) 
          GROUP BY
            T.account
            , T.nick_name
            , T.name
            , T.creator_account
            , T.balance 
          HAVING
            T.account = :actualAccount
            OR COALESCE( 
              SUM( 
                  CASE 
                      WHEN ABD.cancel_flg = TRUE 
                      OR ( 
                          ABD.cancel_flg = FALSE 
                          AND ABD.settle_flg = TRUE
                      ) 
                          THEN ABD.raw_amount 
                      ELSE 0 
                      END
              ), 0
            ) > 0 
          ORDER BY
            T.account DESC`,
          { replacements }
      );
      let whereClause2 = []
      whereClause2.push(`u.creator_account = :actualAccount AND role.name = 'member'`);
      const whereSQL2 = whereClause2.length
        ? "WHERE " + whereClause2.join(" AND ")
        : "";
      const [directMembers] = await sequelize.query(
        `SELECT 
          u.id,
          u.account,
          u.nick_name AS real_name,
          u.name,
          SUM(0) AS remaining_amount,
          COALESCE( 
            SUM( 
              CASE WHEN br.cancel_flg = TRUE OR (br.cancel_flg = FALSE AND br.settle_flg = TRUE) 
                THEN br.amount 
                ELSE 0 
              END
            ), 0
          ) AS total_amount,
          SUM(
            CASE WHEN br.cancel_flg = FALSE && br.settle_flg = TRUE 
              THEN br.amount 
              ELSE 0 
            END
          ) AS valid_total_amount,
          SUM(0) AS wash_code_amount,
          SUM(
            CASE WHEN br.cancel_flg = FALSE && br.settle_flg = TRUE
              THEN 
                CASE WHEN br.win_lose_flg = TRUE 
                  THEN br.actual_win_lose_amount
                  ELSE -br.actual_win_lose_amount 
                END
              ELSE 0
            END
          ) AS win_lose_total_amount,
          SUM(0) AS washing_ratio,
          SUM(0) AS wash_code_payment,
          SUM(0) AS actual_win_lose
        FROM 
          Users u
          INNER JOIN Bets b 
            ON b.user_id = u.id
          INNER JOIN GameRounds gr 
            ON b.round_id = gr.id
          INNER JOIN GameSessions gs 
            ON gr.session_id = gs.id
            ${dateCondition}
          INNER JOIN Roles role 
            ON u.role_id = role.id
          INNER JOIN BetResults br 
            ON br.bet_id = b.id
        ${whereSQL2}`,
        { replacements }
      );
      response(res, 200, true, "Summary Reports fetched successfully", { 
        totalData: totalData || [{ 
          total_amount: 0, 
          valid_total_amount: 0, 
          wash_code_amount: 0, 
          win_lose_total_amount: 0,
          wash_code_payment: 0,
          total_win_lose: 0
        }],
        summaryReports: summaryReports,
        directMembers: directMembers?.[0]?.id !== null ? directMembers : []
      });
    }
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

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
      const userRole = await Role.findOne({
        where: { id: req.user.role_id }
      });
      const loginUserAccount = userRole.name === 'sub_account' ? req.user.creator_account : req.user.account;
      let allUsers = await getAllHierarchyUsers(loginUserAccount);
      const user = await User.findOne({
        where: {
          account: customerAccount,
          id: { 
            [Op.in]: allUsers 
          } 
        },
        include: [{ model: Role, as: "role" }],
      });
      if (!user) {
        return response(res, 403, false, "查无资料");
      } else {
        const relatedMembers = await getAllHierarchyMembers(customerAccount)
        if (relatedMembers && relatedMembers.length > 0) {
          whereClauses.push(`b.user_id IN (:relatedMembers)`);
          replacements.relatedMembers = relatedMembers;
        } else {
          const memberId = user.id
          whereClauses.push(`b.user_id = :memberId`);
          replacements.memberId = memberId;
        }
      }
    } else {
      return response(res, 200, true, "Daily Reports fetched successfully",  {});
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
              CASE WHEN br.cancel_flg = FALSE AND br.settle_flg = TRUE AND br.win_lose_flg IS NOT NULL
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
    response(res, 200, true, "Daily Reports fetched successfully",  { dailyReports });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

const getOnlinePlayers = async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) {
      return response(res, 400, false, "User ID is required");
    }
    const betResults = await BetResult.findAll({
      where: { settle_flg: false },
      attributes: [
        "amount",
        "createdAt",
      ],
      include: [
        {
          model: Result,
          as: "result",
          attributes: ["name"],
        },
        {
          model: Bet,
          as: "bet",
          required: true,
          where: { user_id },
          attributes: ["ip_address"],
          include: [
            {
              model: GameRound,
              as: "gameround",
              required: true,
              attributes: ["round_no"],
              include: [
                {
                  model: GameSession,
                  as: "gameSession",
                  attributes: ["session_no"],
                  include: [
                    {
                      model: Desk,
                      as: "desk",
                      attributes: ["name"],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });
    const onlinePlayers = betResults.map((item) => {
      const deskName =
        item.bet?.gameround?.gameSession?.desk?.name || "-";
      const sessionNo =
        item.bet?.gameround?.gameSession?.session_no || "-";
      const roundNo =
        item.bet?.gameround?.round_no || "-";
      return {
        desk_session_round: `${deskName} / ${sessionNo}-${roundNo}`,
        betting_time: item.createdAt,
        betting_area: item.result?.name || "-",
        bets: item.amount,
        ip: item.bet?.ip_address || "-",
      };
    });
    response(res, 200, true, "Unfinished round bet results fetched successfully", {
      onlinePlayers,
    });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};


module.exports = {
  getBetResults,
  getBetResult,
  createBetResult,
  updateBetResult,
  deleteBetResult,
  getCodeLookUps,
  getSummaryReports,
  getDailyReports,
  getOnlinePlayers,
};