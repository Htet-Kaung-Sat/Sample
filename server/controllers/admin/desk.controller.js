const { Desk,Game} = require("../../models");
const { response } = require("../../utils/response.js");
const { sequelize } = require('../../models');
const {
  createDeskSchema,
  updateDeskSchema,
} = require("../../validations/desk.validation.js");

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

const getDesks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;
    const offset = (page - 1) * limit;

    const desks = await Desk.findAndCountAll({
      limit,
      offset,
      order: [["id", "DESC"]],
      include: [{ model: Game, as: "game" }],
    });

    response(res, 200, true, "Desks fetched successfully", {
      desks: desks.rows,
      pagination: {
        total: desks.count,
        page,
        limit,
        totalPages: Math.ceil(desks.count / limit),
      },
    });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getDesk = async (req, res) => {
  try {
    const desk = await Desk.findByPk(req.params.id, {include: [{ model: Game, as: "game" }]});
    if (!desk) return response(res, 404, false, "Desk not found");

    response(res, 200, true, "Desk fetched successfully", { desk });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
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

module.exports = {
  createDesk,
  updateDesk,
  getDesks,
  getDesk,
  deleteDesk,
  getTableTops,
  getBootSummary
};
