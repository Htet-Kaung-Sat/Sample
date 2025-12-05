const { Desk,Game,User} = require("../../models");
const { response } = require("../../utils/response.js");
const { sequelize } = require('../../models');
const {
  createDeskSchema,
  updateDeskSchema,
} = require("../../validations/desk.validation.js");

const getDesks = async (req, res) => {
  try {
    const page = req.query.page ? parseInt(req.query.page, 10) : null;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : null;
    const usePagination = Number.isInteger(page) && Number.isInteger(limit);
    const rawOrder = req.query.order;
    const allowedSortFields = ["id", "game_id", "name", "baccarat_type", "desk_no", "position", "createdAt", "updatedAt"];
    const allowedDirections = ["ASC", "DESC"];
    let order;
    if (rawOrder && typeof rawOrder === "string") {
      const parts = rawOrder.split(",")
        .map(p => p.trim())
        .filter(Boolean);
      const parsed = [];
      for (const part of parts) {
        const [col, dirRaw] = part.split(":").map(s => s && s.trim());
        if (!col) continue;
        const dir = dirRaw ? dirRaw.toUpperCase() : "ASC";
        if (!allowedSortFields.includes(col)) continue;
        if (!allowedDirections.includes(dir)) continue;
        parsed.push([col, dir]);
      }
      if (parsed.length) order = parsed;
    }
    const includeMap = {
      game: { model: Game, as: "game" },
    };
    const rawInclude = req.query.include;
    let include;
    if (rawInclude && typeof rawInclude === "string") {
      const keys = rawInclude.split(",").map(k => k.trim()).filter(Boolean);
      const inc = [];
      for (const k of keys) {
        if (includeMap[k]) inc.push(includeMap[k]);
      }
      if (inc.length) include = inc;
    }
    const options = {};
    if (usePagination) {
      options.limit = limit;
      options.offset = (page - 1) * limit;
    }
    if (order) options.order = order;
    if (include) options.include = include;
    if (usePagination && include) options.distinct = true;
    if (usePagination) {
      const desks = await Desk.findAndCountAll(options);
      return response(res, 200, true, "Desks fetched successfully", {
        desks: desks.rows,
        pagination: {
          total: desks.count,
          page,
          limit,
          totalPages: Math.ceil(desks.count / limit),
        },
      });
    } else {
      const desks = await Desk.findAll(options);
      return response(res, 200, true, "Desks fetched successfully", {
        desks
      });
    }
  } catch (error) {
    return response(res, 500, false, "Server error", { error: error.message });
  }
};

const getDesk = async (req, res) => {
  try {
    const includeMap = {
      game: { model: Game, as: "game" },
    };
    const rawInclude = req.query.include;
    let include;
    if (rawInclude && typeof rawInclude === "string") {
      const keys = rawInclude.split(",").map(k => k.trim()).filter(Boolean);
      const inc = [];
      for (const k of keys) {
        if (includeMap[k]) inc.push(includeMap[k]);
      }
      if (inc.length) include = inc;
    }
    const options = {};
    if (include) options.include = include;
    if (include) options.distinct = true;
    const desk = await Desk.findByPk(req.params.id, options);
    if (!desk) return response(res, 404, false, "Desk not found");
    response(res, 200, true, "Desk fetched successfully", { desk });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const createDesk = async (req, res) => {
  try {
    const { error, value } = createDeskSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);
    const exists = await Desk.findOne({ where: { name: value.name } });
    if (exists) return response(res, 400, false, "Desk name already exists");
    const desk = await Desk.create(value);
    response(res, 201, true, "Desk created successfully", { desk });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const updateDesk = async (req, res) => {
  try {
    const { error, value } = updateDeskSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);
    const desk = await Desk.findByPk(req.params.id);
    if (!desk) return response(res, 404, false, "Desk not found");
    await desk.update(value);
    response(res, 200, true, "Desk updated successfully", { desk });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const deleteDesk = async (req, res) => {
  try {
    const desk = await Desk.findByPk(req.params.id);
    if (!desk) return response(res, 404, false, "Desk not found");
    await desk.destroy();
    response(res, 200, true, "Desk deleted successfully");
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getTableTops = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let dateCondition = "";
    let replacements = {};

    if (startDate && endDate) {
      dateCondition = "AND gr.createdAt BETWEEN :startDate AND :endDate";
      replacements.startDate = startDate;
      replacements.endDate = endDate;
    }

    const [tableTops] = await sequelize.query(`
      SELECT 
          d.id,
          d.name,
          d.desk_no,
          COALESCE(SUM(br.amount), 0) AS total_amount,
          COALESCE(SUM(CASE WHEN br.isBetted = TRUE AND br.isWin = TRUE THEN br.actual_win_lose_amount ELSE 0 END), 0) AS win_total_amount,
          COALESCE(SUM(CASE WHEN br.isBetted = TRUE AND br.isWin = FALSE THEN br.actual_win_lose_amount ELSE 0 END), 0) AS lose_total_amount,
          COALESCE(SUM(br.amount), 0) - COALESCE(SUM(CASE WHEN br.isBetted = FALSE THEN br.amount ELSE 0 END), 0) AS valid_total_amount,
          COALESCE(SUM(br.amount), 0) AS wash_code_volume,
          COALESCE(SUM(br.amount) * 0.008, 0) AS water_bill
      FROM Desks d
      LEFT JOIN GameSessions gs ON gs.desk_id = d.id
      LEFT JOIN GameRounds gr ON gr.session_id = gs.id ${dateCondition}
      LEFT JOIN Bets b ON b.round_id = gr.id
      LEFT JOIN BetResults br ON br.bet_id = b.id
      GROUP BY d.id
      ORDER BY d.id;
    `, { replacements });
    response(res, 200, true, "Desk Summary fetched successfully", { tableTops });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

const getBootSummary = async (req, res) => {
  try {
    const deskId = parseInt(req.params.deskId);
    const { startDate, endDate } = req.query;

    let dateJoinCondition = "";
    const replacements = { deskId };

    if (startDate && endDate) {
      dateJoinCondition = `
        AND gr.createdAt BETWEEN :startDate AND :endDate
      `;
      replacements.startDate = startDate;
      replacements.endDate = endDate;
    }

    const [bootSummaries] = await sequelize.query(
      `
      SELECT 
        d.id,
        COUNT(DISTINCT gs.id) AS total_sessions,
        COALESCE(SUM(br.amount), 0) AS total_amount,
        COALESCE(SUM(br.amount), 0) -
        COALESCE(SUM(CASE WHEN br.isBetted = FALSE THEN br.amount ELSE 0 END), 0) AS valid_total_amount,
        COALESCE(SUM(CASE WHEN br.isBetted = TRUE AND br.isWin = TRUE THEN br.actual_win_lose_amount ELSE 0 END), 0) AS win_total_amount,
        COALESCE(SUM(CASE WHEN br.isBetted = TRUE AND br.isWin = FALSE THEN br.actual_win_lose_amount ELSE 0 END), 0) AS lose_total_amount,
        COALESCE(SUM(br.amount), 0) AS wash_code_volume,
        COALESCE(SUM(br.amount) * 0.008, 0) AS commission_fee
      FROM Desks d
      LEFT JOIN GameSessions gs ON gs.desk_id = d.id
      LEFT JOIN GameRounds gr 
        ON gr.session_id = gs.id
        ${dateJoinCondition}
      LEFT JOIN Bets b ON b.round_id = gr.id
      LEFT JOIN BetResults br ON br.bet_id = b.id
      WHERE d.id = :deskId
      GROUP BY d.id
      ORDER BY d.id;
      `,
      { replacements }
    );

    return res.status(200).json({
      success: true,
      message: "Boot Summary fetched successfully",
      data: { bootSummaries }
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};


module.exports = {
  getDesks,
  getDesk,
  createDesk,
  updateDesk,
  deleteDesk,
  getTableTops,
  getBootSummary
};
