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
        roleName: "developer",
        password: "dev12345",
        serial_number: 22,
        level: 2
      },
      {
        account: "admin",
        name: "Admin User",
        roleName: "admin",
        password: "admin123",
        serial_number: 1,
        level: 1
      },
      {
        account: "manager",
        name: "Manager User",
        roleName: "manager",
        password: "manager123",
        serial_number: 10,
        level: 6
      },
      {
        account: "staff",
        name: "Staff User",
        roleName: "staff",
        password: "staff123",
        serial_number: 13
      },
      {
        account: "agent1",
        name: "Agent User1",
        roleName: "agent",
        password: "agent123",
        creator_account: "admin",
        serial_number: 6,
        level: 7
      },
      {
        account: "agent2",
        name: "Agent User2",
        roleName: "agent",
        password: "agent123",
        creator_account: "admin",
        serial_number: 8,
        level: 8
      },

      {
        account: "member",
        name: "Member User",
        roleName: "member",
        password: "member123",
        creator_account: "agent1",
        serial_number: 40,
        level: 9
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
        serial_number: u.serial_number,
        account: u.account,
        level: u.level,
        name: u.name,
        password: hashedPassword,
        state: "online",
        role_id: role.id,
        creator_account: u.creator_account || null,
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
