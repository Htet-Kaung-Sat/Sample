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
        level: 2
      },
      {
        account: "admin",
        name: "Admin User",
        roleName: "admin",
        password: "admin123",
        level: 1
      },
      {
        account: "manager",
        name: "Manager User",
        roleName: "manager",
        password: "manager123",
        level: 6
      },
      {
        account: "staff",
        name: "Staff User",
        roleName: "staff",
        password: "staff123",
      },
      {
        account: "agent1",
        name: "Agent User1",
        roleName: "agent",
        password: "agent123",
        creator_account: "admin",
        level: 7
      },
      {
        account: "agent2",
        name: "Agent User2",
        roleName: "agent",
        password: "agent123",
        creator_account: "agent1",
        level: 8
      },
      {
        account: "member1",
        name: "Member1",
        roleName: "member",
        password: "member123",
        creator_account: "agent1",
        level: 9
      },
      {
        account: "agent3",
        name: "Agent3",
        roleName: "agent",
        password: "agent123",
        creator_account: "agent2",
        level: 8
      },
      {
        account: "member2",
        name: "Member2",
        roleName: "member",
        password: "member123",
        creator_account: "agent2",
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
