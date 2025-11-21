'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class GameRound extends Model {

    static associate(models) {
      GameRound.belongsTo(models.GameSession, {
        foreignKey: "session_id",
        as: "gameSession",
      });
    }
  }
  GameRound.init({
    session_id: DataTypes.INTEGER,
    round_no: DataTypes.INTEGER,
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'GameRound',
  });
  return GameRound;
};