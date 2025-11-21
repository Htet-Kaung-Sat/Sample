'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class BetResult extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      BetResult.belongsTo(models.Result, {
        foreignKey: 'result_id',
        as: 'result'
      });
      BetResult.belongsTo(models.Bet, {
        foreignKey: 'bet_id',
        as: 'bet'
      });
    }
  }
  BetResult.init({
    result_id: DataTypes.INTEGER,
    bet_id: DataTypes.INTEGER,
    amount: DataTypes.INTEGER,
    isWin: DataTypes.BOOLEAN,
    isBetted: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'BetResult',
  });
  return BetResult;
};