'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('BetResults', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      result_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Results',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      bet_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Bets',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      order_number: {
        type: Sequelize.STRING(8),
        allowNull: false,
        unique: true,  
      },
      amount: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      actual_win_lose_amount: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      win_lose_flg: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      cancel_flg: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
      },
      settle_flg: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('BetResults');
  }
};