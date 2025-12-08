'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class UserRateLimit extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      UserRateLimit.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "user",
      });
      UserRateLimit.belongsTo(models.RateLimit, {
        foreignKey: "rate_limit_id",
        as: "rateLimit",
      });
    }
  }
  UserRateLimit.init({
    user_id: DataTypes.INTEGER,
    rate_limit_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'UserRateLimit',
  });
  return UserRateLimit;
};