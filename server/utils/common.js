const { sequelize } = require("../models");

const getAllHierarchyMembers = async (account) => {
    let replacements = { account };
    const sqlQuery = `
      WITH RECURSIVE AgentHierarchy AS (
        SELECT
          actual_parent.account
        FROM
          users actual_parent
        WHERE
          actual_parent.account = :account
        UNION ALL
        SELECT
          child.account
        FROM
          users child
          INNER JOIN AgentHierarchy parent
            ON child.creator_account = parent.account
      )
      SELECT
        DISTINCT u.id
      FROM
        users u
        INNER JOIN AgentHierarchy ah
          ON u.creator_account = ah.account
        LEFT JOIN roles r
          ON u.role_id = r.id
      WHERE
        r.name = 'member'
    `;
    const membersResult = await sequelize.query(sqlQuery, { replacements });
    if (membersResult && membersResult[0]) {
      return membersResult[0].map(member => member.id);
    } else {
      return [];
    }
};

const getAllHierarchyAgents = async (account) => {
    let replacements = { account };
    const sqlQuery = `
      WITH RECURSIVE DescendantAgents AS ( 
        SELECT
          u.id
          , u.account
          , u.creator_account
          , u.role_id
          , 0 AS level_depth 
        FROM
          users u 
        WHERE
          u.account = :account 
        UNION ALL 
        SELECT
          u.id
          , u.account
          , u.creator_account
          , u.role_id
          , da.level_depth + 1 
        FROM
          users u 
          INNER JOIN DescendantAgents da 
            ON u.creator_account = da.account
      ) 
      SELECT DISTINCT
        da.id 
      FROM
        DescendantAgents da 
      WHERE
        da.role_id = (SELECT id FROM roles WHERE name = 'agent') 
      ORDER BY
        da.id`;
    const results = await sequelize.query(sqlQuery, { replacements });
    if (results && results[0]) {
      return results[0].map(result => result.id);
    } else {
      return [];
    }
};

const getAllHierarchyUsers = async (account, notRoot = false) => {
    let replacements = { account };
    const rootFilter = notRoot ? "AND da.level_depth > 0" : "";
    const sqlQuery = `
      WITH RECURSIVE AllDescendants AS ( 
        SELECT
          u.id
          , u.account
          , u.creator_account
          , u.role_id
          , (SELECT name FROM roles WHERE id = u.role_id) AS role_name
          , 0 AS level_depth 
        FROM
          users u 
        WHERE
          u.account = :account 
        UNION ALL 
        SELECT
          u.id
          , u.account
          , u.creator_account
          , u.role_id
          , (SELECT name FROM roles WHERE id = u.role_id) AS role_name
          , da.level_depth + 1 
        FROM
          users u 
          INNER JOIN AllDescendants da 
            ON u.creator_account = da.account
      ) 
      SELECT DISTINCT
        da.id 
      FROM
        AllDescendants da 
      WHERE
        da.role_name in ('agent', 'member')
        ${rootFilter}
      ORDER BY
        da.id DESC`;
    const results = await sequelize.query(sqlQuery, { replacements });
    if (results && results[0]) {
      return results[0].map(result => result.id);
    } else {
      return [];
    }
};

const getTotalBalance = async (account) => {
    let replacements = { account };
    const sqlQuery = `
      WITH RECURSIVE AgentHierarchy AS ( 
        SELECT
          u.account
          , u.balance
          , u.creator_account 
        FROM
          users u 
        WHERE
          u.account = :account 
        UNION ALL 
        SELECT
          u_child.account
          , u_child.balance
          , u_child.creator_account 
        FROM
          users u_child 
          INNER JOIN AgentHierarchy ah 
            ON u_child.creator_account = ah.account
      ) 
      SELECT
        SUM(balance) AS total_balance 
      FROM
        AgentHierarchy`;
    const results = await sequelize.query(sqlQuery, { replacements });
    if (results && results[0]) {
      return results?.[0]?.[0]?.total_balance;
    } else {
      return 0;
    }
};

module.exports = { getAllHierarchyMembers, getAllHierarchyAgents, getAllHierarchyUsers, getTotalBalance };