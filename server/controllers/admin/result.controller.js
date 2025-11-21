const { Result, Game } = require("../../models");
const {
  createResultSchema,
  updateResultSchema,
} = require("../../validations/result.validation");

exports.getResults = async (req, res) => {
  try {
    const results = await Result.findAll({
      include: [{ model: Game, as: "game" }],
      order: [["id", "DESC"]],
    });

    res.status(200).json({ success: true, data: results });
  } catch (err) {
    console.error("GET Results Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.getResult = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Result.findByPk(id, {
      include: [{ model: Game, as: "game" }],
    });

    if (!result) {
      return res.status(404).json({ success: false, message: "Result not found" });
    }

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.error("GET Result Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.createResult = async (req, res) => {
  try {
    const { error } = createResultSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const { game_id, baccarat_type, position, key, name, ratio } = req.body;

    const newResult = await Result.create({
      game_id,
      baccarat_type,
      position,
      key,
      name,
      ratio,
    });

    res.status(201).json({
      success: true,
      message: "Result created successfully",
      data: newResult,
    });
  } catch (err) {
    console.error("Create Result Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.updateResult = async (req, res) => {
  try {
    const { error } = updateResultSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const { id } = req.params;
    const result = await Result.findByPk(id);
    if (!result) {
      return res.status(404).json({ success: false, message: "Result not found" });
    }

    const { game_id, key, name, ratio } = req.body;
    await result.update({
      game_id,
      baccarat_type,
      position,
      key,
      name,
      ratio,
    });

    res.status(200).json({
      success: true,
      message: "Result updated successfully",
      data: result,
    });
  } catch (err) {
    console.error("Update Result Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.deleteResult = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Result.findByPk(id);
    if (!result) {
      return res.status(404).json({ success: false, message: "Result not found" });
    }

    await result.destroy();

    res.status(200).json({
      success: true,
      message: "Result deleted successfully",
    });
  } catch (err) {
    console.error("Delete Result Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
