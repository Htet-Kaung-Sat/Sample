"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert("Roles", [
      {
        name: "Developer",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Manager",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Staff",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Player",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Agent",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "SubAccount",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Roles", null, {});
  },
};
