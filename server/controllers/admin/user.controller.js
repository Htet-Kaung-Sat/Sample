const { sequelize, User, Role } = require("../../models");
const { response } = require("../../utils/response.js");
const { Op } = require("sequelize");
const bcrypt = require("bcryptjs");
const {
  createUserSchema,
  updateUserSchema,
  updateUserBalanceSchema
} = require("../../validations/user.validation.js");
const { getAllHierarchyAgents, getTotalBalance, getAllHierarchyUsers } = require("../../utils/common.js");
const { createOperationLog } = require("./operationLog.controller.js");

const getUsers = async (req, res) => {
  try {
    const page = req.query.page ? parseInt(req.query.page, 10) : null;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : null;
    const usePagination = Number.isInteger(page) && Number.isInteger(limit);
    const rawOrder = req.query.order;
    const allowedSortFields = ["id", "role_id", "account", "creator_account", "name", "nick_name","password", "state",
      "status", "baccarat_flg", "dragon_tiger_flg", "niu_niu_flg","balance", "code_type", "upper_lower_type","share",
      "createdAt", "updatedAt"];
    const allowedDirections = ["ASC", "DESC"];
    let order;
    if (rawOrder && typeof rawOrder === "string") {
      const parts = rawOrder.split(",")
        .map(p => p.trim())
        .filter(Boolean);
      const parsed = [];
      for (const part of parts) {
        const [col, dirRaw] = part.split(":").map(s => s && s.trim());
        if (!col) continue;
        const dir = dirRaw ? dirRaw.toUpperCase() : "ASC";
        if (!allowedSortFields.includes(col)) continue;
        if (!allowedDirections.includes(dir)) continue;
        parsed.push([col, dir]);
      }
      if (parsed.length) order = parsed;
    }
    const includeMap = {
      role: { model: Role, as: "role" },
    };
    const rawInclude = req.query.include;
    let include;
    if (rawInclude && typeof rawInclude === "string") {
      const keys = rawInclude.split(",").map(k => k.trim()).filter(Boolean);
      const inc = [];
      for (const k of keys) {
        if (includeMap[k]) inc.push(includeMap[k]);
      }
      if (inc.length) include = inc;
    }
    const whereClause = {};
    if (req.query.creator_account) {
      whereClause.creator_account = req.query.creator_account;
    }
    if (req.query.account) {
      whereClause.account = req.query.account;
    }
    if(req.query.allHierarchy) {
      const users = await getAllHierarchyUsers(req.query.allHierarchy)
      whereClause.id = {
        [Op.in]: users
      };
    }
    if (req.query.name && req.query.nameAccount) {
      if (req.query.nameAccount === "account") {
        whereClause.account = req.query.name;
      } else if (req.query.nameAccount === "nick_name") {
        whereClause.nick_name = req.query.name;
      }
    }
    if (req.query.status) {
      whereClause.status = req.query.status;
    }
    if (req.query.role) {
      whereClause.role_id = req.query.role;
    }
    const options = {};
    if (Object.keys(whereClause).length) options.where = whereClause;
    if (usePagination) {
      options.limit = limit;
      options.offset = (page - 1) * limit;
    }
    if (order) options.order = order;
    if (include) options.include = include;
    if (usePagination && include) options.distinct = true;
    if (req.query.onlyMemberAgent === "true") {
      options.include = options.include || [];
      options.include.push({
        model: Role,
        as: "role",
        where: {
          name: {
            [Op.in]: ["member", "agent"],
          },
        },
      });
      options.distinct = true;
    }
    if (req.query.role_name) {
      options.include = options.include || [];
      options.include.push({
        model: Role,
        as: "role",
        where: { name: req.query.role_name }
      });
      options.distinct = true;
    }
    let users;
    let count = 0;
    if (usePagination) {
      const result = await User.findAndCountAll(options);
      users = result.rows;
      count = result.count;
    } else {
      users = await User.findAll(options);
    }
    if (req.query.totalBalance && users.length > 0) {
      const balancePromises = users.map(async (user) => {
        const userPlain = user.get({ plain: true });
        userPlain.total_balance = await getTotalBalance(userPlain.account);
        return userPlain;
      });
      users = await Promise.all(balancePromises);
    }
    if (usePagination) {
      return response(res, 200, true, "Users fetched successfully", {
        users: users,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        },
      });
    } else {
      return response(res, 200, true, "Users fetched successfully", {
        users
      });
    }
  } catch (error) {
    return response(res, 500, false, "Server error", { error: error.message });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [{ model: Role, as: "role" }],
    });

    if (!user) return response(res, 404, false, "User not found");

    response(res, 200, true, "User fetched successfully", { user });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const createUser = async (req, res) => {
  try {
    const { error, value } = createUserSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);

    const exists = await User.findOne({ where: { account: value.account } });
    if (exists) return response(res, 400, false, "Account already exists");

    const user = await User.create(value);
    response(res, 201, true, "User created successfully", { user });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { error, value } = updateUserSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);
    const user = await User.findByPk(req.params.id);
    if (!user) return response(res, 404, false, "User not found");
    if (req.body.is_subaccount) {
      const loginUser = await User.findByPk(req.user.id);
      const isMatch = await bcrypt.compare(req.body.login_password, loginUser.password);
      if (!isMatch) return response(res, 401, false, "管理员密码与旧管理员密码不相符");
    } else if (req.body.oldPassword) {
      const isMatch = await bcrypt.compare(req.body.oldPassword, user.password);
      if (!isMatch) return response(res, 401, false, "管理员密码与旧管理员密码不相符");
    }
    await user.update(value);
    response(res, 200, true, "User updated successfully", { user });
  } catch (err) {
    response(res, 500, false, "Server error", { error: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) return response(res, 404, false, "User not found");

    await user.destroy();

    response(res, 200, true, "User deleted successfully");
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const getAgentTrees = async (req, res) => {
  try {
    const userRole = await Role.findOne({
      where: { id: req.user.role_id }
    });
    const loginAccount = userRole.name === "sub_account" ? req.user.creator_account : req.user.account;
    const account = req.query.account;
    let replacements = {};
    replacements.loginAccount = loginAccount;
    replacements.account = account;
    const [users] = await sequelize.query(
      `WITH RECURSIVE ancestors AS ( 
        SELECT
          id
          , account
          , creator_account
          , role_id 
        FROM
          users 
        WHERE
          TRIM(account) = TRIM(:account) 
        UNION ALL 
        SELECT
          p.id
          , p.account
          , p.creator_account
          , p.role_id 
        FROM
          users p 
          JOIN ancestors a 
            ON TRIM(a.creator_account) = TRIM(p.account) 
        WHERE
          TRIM(a.account) != :loginAccount
      ) 
      , children AS ( 
        SELECT
          id
          , account
          , creator_account
          , role_id 
        FROM
          users 
        WHERE
          TRIM(creator_account) = TRIM(:account) 
          AND role_id = (SELECT id FROM roles WHERE name = 'agent') 
      ) 
      SELECT DISTINCT
        id
        , account
        , creator_account
        , role_id 
      FROM
        ancestors 
      UNION 
      SELECT DISTINCT
        id
        , account
        , creator_account
        , role_id 
      FROM
        children 
      ORDER BY
        id`,
      { replacements }
    );
    response(res, 200, true, "Agent Tree fetched successfully",  { users });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

const checkExistOrNotAgents = async (req, res) => {
  try {
    const userRole = await Role.findOne({
      where: { id: req.user.role_id }
    });
    const loginAccount = userRole.name === "sub_account" ? req.user.creator_account : req.user.account;
    const account = req.query.account;
    let replacements = {};
    const agents = await getAllHierarchyAgents(loginAccount)
    replacements.agents = agents;
    replacements.account = account;
    if(agents.length <= 0) {
      return response(res, 200, true, "Check Agent Tree fetched successfully",  []);
    }
    const [users] = await sequelize.query(
      ` SELECT
          id
          , account
          , creator_account
          , role_id 
        FROM
          users 
        WHERE
          account = :account
          AND id in(:agents)`,
      { replacements }
    );
    response(res, 200, true, "Agent Tree fetched successfully",  { users });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

const userLockUnlock = async (req, res) => {
  try {
    const { account, state: action } = req.query;
    const targetRoles = await Role.findAll({
      where: { name: ["member", "agent"] },
      attributes: ["id"]
    });
    const roleIds = targetRoles.map(r => r.id);
    let newState = "";
    let oldState = "";
    if (action === "lock") {
      newState = "locking";
      oldState = "normal";
    } else if (action === "unlock") {
      newState = "normal";
      oldState = "locking";
    } else {
      return response(res, 400, false, "Invalid state action. Use 'lock' or 'unlock'.");
    }
    const [updatedCount] = await User.update(
      { state: newState },
      {
        where: {
          creator_account: account,
          state: oldState,
          role_id: roleIds
        }
      }
    );
    response(res, 200, true, "Users locking/Unlock updated successfully", {updatedCount});
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
}

const getMemberAndUpperAgent = async (req, res) => {
  try {
    const memberId = req.query.member_id
    const agentId = req.query.agent_id
    const users = await User.findAll({
      where: {
        id: { [Op.in]: [memberId, agentId] },
      },
    });
    return response(res, 200, true, "Users fetched successfully", {users});
  } catch (error) {
    return response(res, 500, false, "Server error", { error: error.message });
  }
}

const updateUserBalance = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { error, value } = updateUserBalanceSchema.validate(req.body);
    if (error) return response(res, 400, false, error.details[0].message);
    const { amount, status, remark, operator_user_id, operated_user_id, action, ip_location } = value;
    const logsData = {
      operator_user_id,
      operated_user_id,
      action,
      ip_location,
      amount,
      remark,
    };
    const memberId = req.params.memberId
    const agentId = req.params.agentId
    const users = await User.findAll({
      where: {
        id: { [Op.in]: [memberId, agentId] },
      },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (users.length !== 2)
      return res.status(404).json({ success: false, message: "Member or Agent not found" });
    const member = users.find(u => u.id == memberId);
    const agent = users.find(u => u.id == agentId);
    if (!member || !agent)
      return res.status(404).json({ success: false, message: "Member or Agent not found" });
    if (status === "1") {
      if (agent.balance < Number(amount))
        return res.status(400).json({ success: false, message: "Agent balance not enough" });
      member.balance += Number(amount);
      agent.balance -= Number(amount);
    } else if (status === "2") {
      if (member.balance < Number(amount))
        return res.status(400).json({ success: false, message: "Member balance not enough" });
      member.balance -= Number(amount);
      agent.balance += Number(amount);
    } else {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }
    await member.save({ transaction: t });
    await agent.save({ transaction: t }); 
    const result = await createOperationLog(t, logsData);
    if (!result.success) {
      await t.rollback();
      return response(res, 500, false, "Failed to create operation log");
    }
    await t.commit();
    response(res, 200, true, "Balance Update Sucessfully.", { users });
  } catch (err) {
    await t.rollback();
    response(res, 500, false, "Server error", { error: err.message });
  }
};

module.exports = {
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getAgentTrees,
  checkExistOrNotAgents,
  userLockUnlock,
  getMemberAndUpperAgent,
  updateUserBalance,
};
