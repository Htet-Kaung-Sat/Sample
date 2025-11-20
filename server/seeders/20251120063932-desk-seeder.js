'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const timestamp = new Date();

    const desksData = [
      { type: "NIUNIU", name: "G20" },
      { type: "BACCARAT", name: "N6", baccart_type: "N" },
      { type: "BACCARAT", name: "N8", baccart_type: "N" },
      { type: "BACCARAT", name: "G01", baccart_type: "G" },
      { type: "BACCARAT", name: "G02", baccart_type: "G" },
      { type: "BACCARAT", name: "G03", baccart_type: "G" },
      { type: "BACCARAT", name: "G05", baccart_type: "G" },
      { type: "BACCARAT", name: "B1", baccart_type: "B" },
      { type: "BACCARAT", name: "B2", baccart_type: "B" },
      { type: "BACCARAT", name: "B3", baccart_type: "B" },
      { type: "BACCARAT", name: "B5", baccart_type: "B" },
      { type: "LONGHU", name: "G11" },
      { type: "LONGHU", name: "G12"},
      { type: "LONGHU", name: "G13"},
      { type: "LONGHU", name: "G15"},
    ];

    const desksToInsert = desksData.map(desk => ({
      type: desk.type,
      name: desk.name,
      baccart_type: desk.baccart_type,
      createdAt: timestamp,
      updatedAt: timestamp,
    }));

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
