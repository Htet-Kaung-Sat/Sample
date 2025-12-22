const { sequelize, User, OperationLog } = require("../../models");
const { response } = require("../../utils/response.js");
const { Op } = require("sequelize");

const getOperationLog = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;
    const offset = (page - 1) * limit;
    const {
      startDate,
      endDate,
      operatorAccount,
      operatedAccount,
      ipLocation,
      selectedAction,
    } = req.query;
    const where = {};
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }
    if (selectedAction) {
      if (selectedAction === 'topup') {
        where.action = {
          [Op.in]: ['points_boost', 'deposit'],
        };
      } else {
        where.action = selectedAction;
      }
    }
    if (ipLocation) {
      where.ip_location = ipLocation;
    }
    const operationsLogs = await OperationLog.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'operator',
          attributes: ['id', 'account'],
          where: operatorAccount
            ? { account: operatorAccount }
            : undefined,
        },
        {
          model: User,
          as: 'operatedUser',
          attributes: ['id', 'account'],
          where: operatedAccount
            ? { account: operatedAccount }
            : undefined,
        },
      ],
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });
     return response(res, 200, true, "Operation Log Fetch Successfully.", {
        operationLogs: operationsLogs.rows,
        pagination: {
          total: operationsLogs.count,
          page,
          limit,
          offset,
          totalPages: Math.ceil(operationsLogs.count / limit),
        },
      });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const createOperationLog = async(req, res)=>{
  const t = await sequelize.transaction();
  try {
    const {operator_user_id,
          operated_user_id,
          action,
          ip_location,
          amount,
          remark,
        } = req.body
    const operation_id = "";
    let description = "";
    const users = await User.findAll({ where: { id: operated_user_id  } });
    const descriptions = {
      points_boost: "对玩家["+ users[0].account +"]执行了[上分]操作，充值金额["+ amount +"]分数为["+ amount +"]，操作后余额为["+ users[0].balance +"]",
      deposit: "对玩家["+ users[0].account +"]执行了[下分]操作，充值金额["+ amount +"]，分数为["+ amount +"]，操作后余额为["+ users[0].balance +"]",
      login: users[0].account +"登录操作",
    }
     switch (action) {
        case 'points_boost':
          actionInsert = "代理手动上分"
          description = descriptions.points_boost
        break;
        case 'deposit':
          actionInsert = "代理手动下分"
          description = descriptions.deposit
        break;
        case 'login':
          actionInsert = "代理手动下分"
          description = descriptions.login
        break;
      default:
        break;
     }
    const value = {
      operator_user_id,
      action,
      action_display: actionInsert,
      operated_user_id,
      description,
      operation_id,
      ip_location,
      remark
    }
    await OperationLog.create(value,{ transaction: t });
    await t.commit(); 
    return response(res, 201, true, "Operation Log created successfully");
  } catch (err) {
    await t.rollback();
    response(res, 500, false, "Server error", { error: err.message });
  }
}

module.exports = {
  getOperationLog,
  createOperationLog
}