const { UserRateLimit } = require("../../models");
const { response } = require("../../utils/response.js");

async function getUserRateLimits(req, res) {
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


module.exports = { getUserRateLimits };
