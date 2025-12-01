"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class transaction extends Model {
    static associate(models) {}
  }
  transaction.init(
    {
      bet_result_id: DataTypes.INTEGER,
      transaction_type: DataTypes.STRING,
      before_amount: DataTypes.INTEGER,
      after_amount: DataTypes.INTEGER,
    },
    {
      sequelize,
      modelName: "Transaction",
    }
  );
  return transaction;
};
