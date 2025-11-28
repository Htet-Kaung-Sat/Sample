"use strict";
const { Model } = require("sequelize");
const bcrypt = require("bcryptjs");

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      User.belongsTo(models.Role, {
        foreignKey: "role_id",
        as: "role",
      });
      User.hasMany(models.LoginInfo, {
        foreignKey: "user_id",
        as: "loginInfos",
      });
      User.hasMany(models.GameSession, {
        foreignKey: "user_id",
        as: "gameSessions",
      });
      User.hasMany(models.Bet, {
        foreignKey: "user_id",
        as: "bet",
      });
    }

    async validPassword(password) {
      return await bcrypt.compare(password, this.password);
    }
  }
  User.init(
    {
      account: DataTypes.STRING,
      name: DataTypes.STRING,
      password: DataTypes.STRING,
      state: DataTypes.STRING,
      status: DataTypes.STRING,
      code_type: DataTypes.STRING,
      min_bet: DataTypes.INTEGER,
      max_bet: DataTypes.INTEGER,
      balance: DataTypes.INTEGER,
      share: DataTypes.DECIMAL(10, 2),
      commission: DataTypes.DECIMAL(10, 2),
      creator_account: DataTypes.STRING,
      role_id: DataTypes.INTEGER,
    },
    {
      sequelize,
      modelName: "User",

      hooks: {
        // Hash password before create
        beforeCreate: async (user) => {
          if (user.password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(user.password, salt);
          }
        },

        // Hash password before update
        beforeUpdate: async (user) => {
          if (user.changed("password")) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(user.password, salt);
          }
        },
      },
    }
  );
  return User;
};
