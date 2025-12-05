"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Users", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      role_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "roles",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      account: {
        allowNull: false,
        unique: true,
        type: Sequelize.STRING,
      },
      creator_account: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      nick_name: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      password: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      state: {
        allowNull: false,
        defaultValue: "online",
        type: Sequelize.STRING,
      },
      status: {
        type: Sequelize.STRING,
      },
      baccarat_flg: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
      },
      dragon_tiger_flg: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
      },
      niu_niu_flg: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      balance: {
        defaultValue: 0,
        type: Sequelize.INTEGER,
      },
      code_type: {
        type: Sequelize.STRING,
      },
      commission: {
        type: Sequelize.DECIMAL(10, 2),
      },
      upper_lower_type: {
        type: Sequelize.STRING,
      },
      share: {
        type: Sequelize.DECIMAL(10, 2),
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("Users");
  },
};
