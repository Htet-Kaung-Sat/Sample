"use strict";

const bcrypt = require("bcryptjs");
const { Role } = require("../models");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const timestamp = new Date();

    const usersData = [
      {
        account: "dev",
        name: "Developer User",
        roleName: "Developer",
        password: "dev12345",
      },
      {
        account: "admin",
        name: "Admin User",
        roleName: "Admin",
        password: "admin123",
      },
      {
        account: "manager",
        name: "Manager User",
        roleName: "Manager",
        password: "manager123",
      },
      {
        account: "staff",
        name: "Staff User",
        roleName: "Staff",
        password: "staff123",
      },
      {
        account: "player",
        name: "Player User",
        roleName: "Player",
        password: "player123",
      },
    ];

    const usersToInsert = [];

    for (const u of usersData) {
      const role = await Role.findOne({ where: { name: u.roleName } });
      if (!role) {
        throw new Error(
          `Role ${u.roleName} not found. Please run Role seeder first.`
        );
      }

      const hashedPassword = await bcrypt.hash(u.password, 10);

      usersToInsert.push({
        account: u.account,
        name: u.name,
        password: hashedPassword,
        state: "online",
        role_id: role.id,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    }

    await queryInterface.bulkInsert("Users", usersToInsert, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete(
      "Users",
      {
        account: ["dev", "admin", "manager", "staff", "player"],
      },
      {}
    );
  },
};
