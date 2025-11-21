'use strict';
const { Game } = require("../models");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const timestamp = new Date();

    const desksData = [
      { game: "NIUNIU", name: "G20" },
      { game: "BACCARAT", name: "N6", baccarat_type: "N" },
      { game: "BACCARAT", name: "N8", baccarat_type: "N" },
      { game: "BACCARAT", name: "G01", baccarat_type: "G" },
      { game: "BACCARAT", name: "G02", baccarat_type: "G" },
      { game: "BACCARAT", name: "G03", baccarat_type: "G" },
      { game: "BACCARAT", name: "G05", baccarat_type: "G" },
      { game: "BACCARAT", name: "B1", baccarat_type: "B" },
      { game: "BACCARAT", name: "B2", baccarat_type: "B" },
      { game: "BACCARAT", name: "B3", baccarat_type: "B" },
      { game: "BACCARAT", name: "B5", baccarat_type: "B" },
      { game: "LONGHU", name: "G11"},
      { game: "LONGHU", name: "G12"},
      { game: "LONGHU", name: "G13"},
      { game: "LONGHU", name: "G15"},
    ];

    const desksToInsert = [];

    for (const desk of desksData) {
          const game = await Game.findOne({ where: { type: desk.game } });
          if (!game) {
            throw new Error(
              `Game ${desk.game} not found. Please run Game seeder first.`
            );
          }

          desksToInsert.push({
           game_id: game.id,
           name: desk.name,
           baccarat_type: desk.baccarat_type || null,
           createdAt: timestamp,
           updatedAt: timestamp,
          });
        }

    await queryInterface.bulkInsert("Desks", desksToInsert, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete(
      "Desks",
      {},
      {}
    );
  }
};
