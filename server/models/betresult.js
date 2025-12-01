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
    order_number: {
      type: DataTypes.STRING(8),
      allowNull: false,
      unique: true,
    },
    amount: DataTypes.INTEGER,
    isWin: DataTypes.BOOLEAN,
    isBetted: DataTypes.BOOLEAN,
    settle_flg: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'BetResult',
    hooks: {
      beforeCreate: async (betResult, options) => {
        const maxOrderNumberResult = await betResult.constructor.findOne({ // Use betResult.constructor for self-reference
          attributes: [
            [sequelize.fn('MAX', sequelize.cast(sequelize.col('order_number'), 'SIGNED')), 'maxOrder']
          ],
          raw: true,
          transaction: options.transaction
      });
      const nextNumericValue = (maxOrderNumberResult.maxOrder || 0) + 1;
      const paddedOrderNumber = String(nextNumericValue).padStart(8, '0');
      betResult.order_number = paddedOrderNumber;
    },
  }
  });
  return BetResult;
};