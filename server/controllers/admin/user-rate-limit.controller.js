const { RateLimit, sequelize, UserRateLimit } = require("../../models");
const { response } = require("../../utils/response.js");
/* const { Op } = require("sequelize"); */

const getUpperUserRateLimits = async (req, res) => {
  try {
    const account = req.query.account;
    let replacements = {};
    replacements.account = account
    const [rateLimits] = await sequelize.query(
      `
        SELECT 
          url.id AS id,
          g.id AS game_id,
          u.account AS account,
          g.name AS game_name,
          rl.id AS rate_limit_id,
          CONCAT(rl.min_bet, '-', rl.max_bet) AS bet_rate
        FROM userratelimits AS url 
          Inner JOIN users AS u 
            ON u.id = url.user_id 
          Inner JOIN ratelimits AS rl 
            ON rl.id = url.rate_limit_id 
          Inner JOIN games AS g 
            ON g.id = rl.game_id 
        WHERE u.account = :account
        ORDER BY 
          g.name ASC, 
          rl.min_bet ASC`,
        { replacements }
    );
    response(res, 200, true, "Rate Limit fetched successfully",  { rateLimits });
  } catch (error) {
    response(res, 500, false, "Server error", { error: error.message });
  }
};

async function saveUserRateLimits(req, res) {
  try {
    const userId = Number(req.body.user_id);
    const payload = req.body;
    if (!userId) {
      return response(res, 400, false, "user_id is required");
    }
    if (!Array.isArray(payload.rate_limits)) {
      return response(res, 400, false, "rate_limits must be an array");
    }
    
    const t = await sequelize.transaction();
    let createdLimits
    try {
      const allRateLimits = await RateLimit.findAll({ transaction: t });
      const rateLimitById = new Map(allRateLimits.map((r) => [r.id, r]));
      const submittedRateLimitIds = payload.rate_limits.map((i) => Number(i.rate_limit_id));
      // Validate submitted IDs exist
      const invalidIds = submittedRateLimitIds.filter((id) => !rateLimitById.has(id));
      if (invalidIds.length) {
        await t.rollback();
        throw new Error(`Invalid rate_limit_id(s): ${invalidIds.join(", ")}`);
      }
      const toInsert = submittedRateLimitIds.map((rate_limit_id) => ({ 
        user_id: userId, 
        rate_limit_id 
      }));
      if (toInsert.length) {
        createdLimits = await UserRateLimit.bulkCreate(toInsert, { transaction: t });
      }
    } catch (err) {
      await t.rollback();
      throw err;
    }
    await t.commit();
    return response(res, 200, true, "User Rate Limit created successfully", { 
      user_id: userId,
      rate_limits: createdLimits 
    });
  } catch (err) {
    return response(res, 400, false, err.message || "Failed to save user rate limits");
  }
}

/* async function saveUserRateLimitsInferred(userId, payload) {
  const items = payload.rate_limits;
  if (items.length === 0) {
    throw new Error("必須至少提供一個投注区间");
  }

  const t = await sequelize.transaction();
  try {
    const allRateLimits = await RateLimit.findAll({ transaction: t });
    const rateLimitById = new Map(allRateLimits.map((r) => [r.id, r]));
    const allGameIds = [...new Set(allRateLimits.map((r) => r.game_id))];

    const submittedRateLimitIds = items.map((i) => Number(i.rate_limit_id));

    // Validate submitted IDs exist
    const invalidIds = submittedRateLimitIds.filter((id) => !rateLimitById.has(id));
    if (invalidIds.length) {
      throw new Error(`Invalid rate_limit_id(s): ${invalidIds.join(", ")}`);
    }

    // Determine role from payload (member if game_id exists)
    const isMember = items.every((i) => i.game_id != null);

    if (isMember) {
      // Member: validate one per game
      const gameMap = {};
      for (const it of items) {
        const gid = Number(it.game_id);
        if (!gameMap[gid]) gameMap[gid] = [];
        gameMap[gid].push(it.rate_limit_id);
      }

      // All games must have exactly one
      if (Object.keys(gameMap).length !== allGameIds.length) {
        throw new Error(
          `成員有效負載必須包含每個遊戲一個速率限制。預期有 ${allGameIds.length} 個遊戲，實際上有 ${Object.keys(gameMap).length} 個遊戲`
        );
      }

      for (const [gid, rids] of Object.entries(gameMap)) {
        if (rids.length !== 1) {
          throw new Error(`Game ${gid} must have exactly one rate_limit_id.`);
        }
        const rl = rateLimitById.get(rids[0]);
        if (!rl || rl.game_id !== Number(gid)) {
          throw new Error(`rate_limit_id ${rids[0]} does not belong to game ${gid}`);
        }
      }
    } else {
      // Agent: at least one per game must be selected
      const grouped = {};
      for (const rl of allRateLimits) {
        if (!grouped[rl.game_id]) grouped[rl.game_id] = [];
        grouped[rl.game_id].push(rl.id);
      }

      for (const gameId of allGameIds) {
        const hasSelected = items.some((i) => grouped[gameId].includes(i.rate_limit_id));
        if (!hasSelected) {
          throw new Error(`遊戲 ${gameId} 至少要選擇一個 rate_limit_id。`);
        }
      }
    }

    // Fetch current user assignments
    const existingUserRows = await UserRateLimit.findAll({
      where: { user_id: userId },
      transaction: t,
    });
    const existingRateIds = existingUserRows.map((r) => r.rate_limit_id);

    // Determine deletions (existing but not in payload)
    const toDelete = existingRateIds.filter((id) => !submittedRateLimitIds.includes(id));

    // Determine inserts (payload but not in DB)
    const toInsert = submittedRateLimitIds
      .filter((id) => !existingRateIds.includes(id))
      .map((rate_limit_id) => ({ user_id: userId, rate_limit_id }));

    if (toDelete.length) {
      await UserRateLimit.destroy({
        where: { user_id: userId, rate_limit_id: { [Op.in]: toDelete } },
        transaction: t,
      });
    }

    if (toInsert.length) {
      await UserRateLimit.bulkCreate(toInsert, { transaction: t });
    }

    await t.commit();

    return {
      success: true,
      message: "速率限制已成功處理。",
      added: toInsert.length,
      deleted: toDelete.length,
    };
  } catch (err) {
    await t.rollback();
    throw err;
  }
} */

/* async function getUserRateLimits(req, res) {
  const userId = Number(req.params.id);
  
  if (!Number.isInteger(userId) || userId <= 0) {
    return response(res, 400, false, "Valid user ID is required");
  }

  try {
    const rateLimits = await UserRateLimit.findAll({
      where: { user_id: userId },
      attributes: ["user_id", "rate_limit_id"],
      raw: true,
    });

    return res.json({
        success: true,
        message: "User rate limits fetched successfully",
        data: {  userRateLimits: rateLimits },
        });

  } catch (err) {
    console.error(err);
    return response(res, 500, false, "Failed to fetch user rate limits", { error: err.message });
  }
}

 */


module.exports = { 
  getUpperUserRateLimits,
  saveUserRateLimits
  /* getUserRateLimits, */
};
