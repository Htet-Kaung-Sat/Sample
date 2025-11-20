'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Desk extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Desk.init({
    name: DataTypes.STRING,
    type: DataTypes.STRING,
    baccart_type: DataTypes.ENUM("N", "G", "B"),
  }, {
    sequelize,
    modelName: 'Desk',
  });
  return Desk;
};