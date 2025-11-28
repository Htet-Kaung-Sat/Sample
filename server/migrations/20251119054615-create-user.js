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
      account: {
        allowNull: false,
        unique: true,
        type: Sequelize.STRING,
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      password: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      state: {
        allowNull: false,
        defaultValue: "online",
        type: Sequelize.ENUM("online", "offline"),
      },
      status: {
        type: Sequelize.STRING,
      },
      code_type: {
        type: Sequelize.STRING,
      },
      min_bet: {
        type: Sequelize.INTEGER,
      },
      max_bet: {
        type: Sequelize.INTEGER,
      },
      balance: {
        defaultValue: 0,
        type: Sequelize.INTEGER,
      },
      share: {
        type: Sequelize.DECIMAL(10, 2),
      },
      commission: {
        type: Sequelize.DECIMAL(10, 2),
      },
      creator_account: {
        allowNull: true,
        type: Sequelize.STRING,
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
