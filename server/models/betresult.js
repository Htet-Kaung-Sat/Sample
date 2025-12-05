"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class BetResult extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      BetResult.belongsTo(models.Result, {
        foreignKey: "result_id",
        as: "result",
      });
      BetResult.belongsTo(models.Bet, {
        foreignKey: "bet_id",
        as: "bet",
      });
    }
  }

  BetResult.init(
    {
      result_id: DataTypes.INTEGER,
      bet_id: DataTypes.INTEGER,
      order_number: {
        type: DataTypes.STRING(8),
        allowNull: false,
        unique: true,
      },
      amount: DataTypes.INTEGER,
      actual_win_lose_amount: DataTypes.INTEGER,
      win_lose_flg: DataTypes.BOOLEAN,
      cancel_flg: DataTypes.BOOLEAN,
      settle_flg: DataTypes.BOOLEAN,
    },
    {
      sequelize,
      modelName: "BetResult",
    }
  );
  return BetResult;
};
