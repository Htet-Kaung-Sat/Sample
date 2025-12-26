const { sequelize, User, OperationLog } = require("../../models/index.js");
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

const createOperationLog = async(t, logData)=>{
  try {
    const {
      operator_user_id,
      operated_user_id,
      action,
      ip_location, 
      actual_amount,
      amount,
      remark,
      oldData,
      newData
    } = logData
    let operation_id = null;
    let description = "";
    let actionInsert = "";
    const users = await User.findAll({ where: { id: operated_user_id  } });
    const lastOperation = await OperationLog.findOne({
      order: [["operation_id", "DESC"]]
    });
    let nextOperation = lastOperation?.operation_id ? parseInt(lastOperation.operation_id) + 1 : 1;
    let changes = "";
    if (action === 'modify') {
      if (newData.name && oldData.name !== newData.name) {
        changes += `姓名: [${oldData.name}] -> [${newData.name}]<br />`;
      }
      if (newData.state && oldData.state !== newData.state) {
        changes += `状态: [${oldData.state}] -> [${newData.state}]`;
      }
      if (newData.password) {
        changes += `密码: [已修改]`;
      }
    } else if (action === 'lock') {
      changes = `锁定操作`
    } else if (action === 'unlock') {
      changes = `解锁操作`
    }
    const descriptions = {
      points_boost: "对玩家["+ users[0].account +"]执行了[上分]操作，<br />充值金额["+ actual_amount +"]，<br />分数为["+ amount +"]，<br />操作后余额为["+ (Number(users[0].balance) + Number(amount)) +"] <br /> 备注: "+ remark,
      deposit: "对玩家["+ users[0].account +"]执行了[下分]操作，<br />充值金额["+ actual_amount +"]，<br />分数为["+ amount +"]，<br />操作后余额为["+ (Number(users[0].balance) - Number(amount)) +"] <br /> 备注: "+ remark,
      login: users[0].account +" 登录操作",
      modify: "对玩家["+ users[0].account +"]执行了[修改人员基本资料]操作，<br />" + changes
    }
    console.log("modifyyyyyyyyyy", descriptions);
     switch (action) {
        case 'points_boost':
          actionInsert = "代理手动上分";
          description = descriptions.points_boost;
          operation_id = nextOperation;
        break;
        case 'deposit':
          actionInsert = "代理手动下分";
          description = descriptions.deposit;
          operation_id = nextOperation;
        break;
        case 'modify':
          actionInsert = newData.screen_name;
          description = descriptions.modify;
        break;
        case 'lock':
          actionInsert = newData.screen_name;
          description = descriptions.modify;
        break;
        case 'unlock':
          actionInsert = newData.screen_name;
          description = descriptions.modify;
        break;
        case 'login':
          actionInsert = "登录";
          description = descriptions.login;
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
    if (value.action === "lock" || value.action === "unlock") {
      value.action = "modify"
    }
    await OperationLog.create(value,{ transaction: t });
    return { success: true };
  } catch (err) {
    return { success: false, error: err };
  }
}

module.exports = {
  getOperationLog,
  createOperationLog
}