const { Desk,Game } = require("../../models");
const { response } = require("../../utils/response.js");
const {
  createDeskSchema,
  updateDeskSchema,
} = require("../../validations/desk.validation.js");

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
};
