'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class LoginInfo extends Model {
    static associate(models) {
    }
    static associate(models) {
      LoginInfo.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "user"
      });
    }

  }
  LoginInfo.init({
    user_id: DataTypes.INTEGER,
    state: DataTypes.BOOLEAN,
    equipment: DataTypes.STRING,
    browser: DataTypes.STRING,
    ip_address: DataTypes.STRING,
    site: DataTypes.STRING,
    createdAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'LoginInfo',
  });
  return LoginInfo;
};