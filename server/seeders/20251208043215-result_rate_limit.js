'use strict';
const { Result, Game, RateLimit } = require("../models");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const timestamp = new Date();

    const range = [
      { target: 1, min_bet:10, max_bet: 5000},
      { target: 2, min_bet:100, max_bet: 10000},
      { target: 3, min_bet:500, max_bet: 50000},
      { target: 4, min_bet:1000, max_bet: 100000},
      { target: 5, min_bet:200, max_bet: 20000},
      { target: 6, min_bet:300, max_bet: 30000},
      { target: 7, min_bet:1000, max_bet: 50000},
    ];

    const resultsData = [
      // NIUNIU 10–5000
      { game: "NIUNIU", resultName: "banker1Double", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "banker1Even", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "banker2Double", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "banker2Even", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "banker3Double", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "banker3Even", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "player1Double", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "player1Even", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "player2Double", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "player2Even", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "player3Double", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "NIUNIU", resultName: "player3Even", min_bet: 10, max_bet: 5000, joker: 1 },

      // NIUNIU 100–10000
      { game: "NIUNIU", resultName: "banker1Double", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "banker1Even", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "banker2Double", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "banker2Even", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "banker3Double", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "banker3Even", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "player1Double", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "player1Even", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "player2Double", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "player2Even", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "player3Double", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "NIUNIU", resultName: "player3Even", min_bet: 100, max_bet: 10000, joker: 2 },

      // NIUNIU 500–50000
      { game: "NIUNIU", resultName: "banker1Double", min_bet: 500, max_bet: 10000, joker: 3 },
      { game: "NIUNIU", resultName: "banker1Even", min_bet: 500, max_bet: 50000, joker: 3 },
      { game: "NIUNIU", resultName: "banker2Double", min_bet: 500, max_bet: 10000, joker: 3 },
      { game: "NIUNIU", resultName: "banker2Even", min_bet: 500, max_bet: 50000, joker: 3 },
      { game: "NIUNIU", resultName: "banker3Double", min_bet: 500, max_bet: 10000, joker: 3 },
      { game: "NIUNIU", resultName: "banker3Even", min_bet: 500, max_bet: 50000, joker: 3 },
      { game: "NIUNIU", resultName: "player1Double", min_bet: 500, max_bet: 10000, joker: 3 },
      { game: "NIUNIU", resultName: "player1Even", min_bet: 500, max_bet: 50000, joker: 3 },
      { game: "NIUNIU", resultName: "player2Double", min_bet: 500, max_bet: 10000, joker: 3 },
      { game: "NIUNIU", resultName: "player2Even", min_bet: 500, max_bet: 50000, joker: 3 },
      { game: "NIUNIU", resultName: "player3Double", min_bet: 500, max_bet: 10000, joker: 3 },
      { game: "NIUNIU", resultName: "player3Even", min_bet: 500, max_bet: 50000, joker: 3 },

      // LONGHU 10–5000 (target 1)
      { game: "LONGHU", resultName: "dragonSingle", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "LONGHU", resultName: "dragonDouble", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "LONGHU", resultName: "dragon", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "LONGHU", resultName: "tie", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "LONGHU", resultName: "tiger", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "LONGHU", resultName: "tigerDouble", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "LONGHU", resultName: "tigerSingle", min_bet: 10, max_bet: 500, joker: 1 },

      // LONGHU 100–10000 (target 2)
      { game: "LONGHU", resultName: "dragonSingle", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "LONGHU", resultName: "dragonDouble", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "LONGHU", resultName: "dragon", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "LONGHU", resultName: "tie", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "LONGHU", resultName: "tiger", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "LONGHU", resultName: "tigerDouble", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "LONGHU", resultName: "tigerSingle", min_bet: 100, max_bet: 1000, joker: 2 },

      // LONGHU 500-50000 (target 3)
      { game: "LONGHU", resultName: "dragonSingle", min_bet: 500, max_bet: 5000, joker: 3 },
      { game: "LONGHU", resultName: "dragonDouble", min_bet: 500, max_bet: 5000, joker: 3 },
      { game: "LONGHU", resultName: "dragon", min_bet: 500, max_bet: 50000, joker: 3 },
      { game: "LONGHU", resultName: "tie", min_bet: 500, max_bet: 5000, joker: 3 },
      { game: "LONGHU", resultName: "tiger", min_bet: 500, max_bet: 50000, joker: 3 },
      { game: "LONGHU", resultName: "tigerDouble", min_bet: 500, max_bet: 5000, joker: 3 },
      { game: "LONGHU", resultName: "tigerSingle", min_bet: 500, max_bet: 5000, joker: 3 },

      // LONGHU 1000–50000 (target 7)
      { game: "LONGHU", resultName: "dragonSingle", min_bet: 1000, max_bet: 5000, joker: 7 },
      { game: "LONGHU", resultName: "dragonDouble", min_bet: 1000, max_bet: 5000, joker: 7 },
      { game: "LONGHU", resultName: "dragon", min_bet: 1000, max_bet: 50000, joker: 7 },
      { game: "LONGHU", resultName: "tie", min_bet: 1000, max_bet: 10000, joker: 7 },
      { game: "LONGHU", resultName: "tiger", min_bet: 1000, max_bet: 50000, joker: 7 },
      { game: "LONGHU", resultName: "tigerDouble", min_bet: 1000, max_bet: 5000, joker: 7 },
      { game: "LONGHU", resultName: "tigerSingle", min_bet: 1000, max_bet: 5000, joker: 7 },

      // LONGHU 200-20000 (target 5)
      { game: "LONGHU", resultName: "dragonSingle", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "LONGHU", resultName: "dragonDouble", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "LONGHU", resultName: "dragon", min_bet: 200, max_bet: 20000, joker: 5 },
      { game: "LONGHU", resultName: "tie", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "LONGHU", resultName: "tiger", min_bet: 200, max_bet: 20000, joker: 5 },
      { game: "LONGHU", resultName: "tigerDouble", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "LONGHU", resultName: "tigerSingle", min_bet: 200, max_bet: 2000, joker: 5 },

      // LONGHU 300–30000 (target 6)
      { game: "LONGHU", resultName: "dragonSingle", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "LONGHU", resultName: "dragonDouble", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "LONGHU", resultName: "dragon", min_bet: 300, max_bet: 30000, joker: 6 },
      { game: "LONGHU", resultName: "tie", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "LONGHU", resultName: "tiger", min_bet: 300, max_bet: 30000, joker: 6 },
      { game: "LONGHU", resultName: "tigerDouble", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "LONGHU", resultName: "tigerSingle", min_bet: 300, max_bet: 2000, joker: 6 },

      // BACCARAT 10–5000 (target 1)
      { game: "BACCARAT", resultName: "banker", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "BACCARAT", resultName: "player", min_bet: 10, max_bet: 5000, joker: 1 },
      { game: "BACCARAT", resultName: "tie", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "BACCARAT", resultName: "playerPair", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "BACCARAT", resultName: "bankerPair", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "BACCARAT", resultName: "supertwoSix", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "BACCARAT", resultName: "big", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "BACCARAT", resultName: "small", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "BACCARAT", resultName: "perfectPair", min_bet: 10, max_bet: 500, joker: 1 },
      { game: "BACCARAT", resultName: "anyPair", min_bet: 10, max_bet: 500, joker: 1 },

      // BACCARAT 100–10000 (target 2)
      { game: "BACCARAT", resultName: "banker", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "BACCARAT", resultName: "player", min_bet: 100, max_bet: 10000, joker: 2 },
      { game: "BACCARAT", resultName: "tie", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "BACCARAT", resultName: "playerPair", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "BACCARAT", resultName: "bankerPair", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "BACCARAT", resultName: "supertwoSix", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "BACCARAT", resultName: "big", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "BACCARAT", resultName: "small", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "BACCARAT", resultName: "perfectPair", min_bet: 100, max_bet: 1000, joker: 2 },
      { game: "BACCARAT", resultName: "anyPair", min_bet: 100, max_bet: 1000, joker: 2 },

      // BACCARAT 500–50000 (target 3)
      { game: "BACCARAT", resultName: "banker", min_bet: 500, max_bet: 50000, joker: 3 },
      { game: "BACCARAT", resultName: "player", min_bet: 500, max_bet: 50000, joker: 3 },
      { game: "BACCARAT", resultName: "tie", min_bet: 500, max_bet: 5000, joker: 3 },
      { game: "BACCARAT", resultName: "playerPair", min_bet: 500, max_bet: 5000, joker: 3 },
      { game: "BACCARAT", resultName: "bankerPair", min_bet: 500, max_bet: 5000, joker: 3 },
      { game: "BACCARAT", resultName: "supertwoSix", min_bet: 500, max_bet: 5000, joker: 3 },
      { game: "BACCARAT", resultName: "big", min_bet: 500, max_bet: 5000, joker: 3 },
      { game: "BACCARAT", resultName: "small", min_bet: 500, max_bet: 5000, joker: 3 },
      { game: "BACCARAT", resultName: "perfectPair", min_bet: 500, max_bet: 2500, joker: 3 },
      { game: "BACCARAT", resultName: "anyPair", min_bet: 500, max_bet: 2500, joker: 3 },

       // BACCARAT 1000–100000 (target 4)
      { game: "BACCARAT", resultName: "banker", min_bet: 1000, max_bet: 100000, joker: 4 },
      { game: "BACCARAT", resultName: "player", min_bet: 1000, max_bet: 100000, joker: 4 },
      { game: "BACCARAT", resultName: "tie", min_bet: 1000, max_bet: 10000, joker: 4 },
      { game: "BACCARAT", resultName: "playerPair", min_bet: 1000, max_bet: 5000, joker: 4 },
      { game: "BACCARAT", resultName: "bankerPair", min_bet: 1000, max_bet: 5000, joker: 4 },
      { game: "BACCARAT", resultName: "supertwoSix", min_bet: 1000, max_bet: 10000, joker: 4 },
      { game: "BACCARAT", resultName: "big", min_bet: 1000, max_bet: 10000, joker: 4 },
      { game: "BACCARAT", resultName: "small", min_bet: 1000, max_bet: 10000, joker: 4 },
      { game: "BACCARAT", resultName: "perfectPair", min_bet: 1000, max_bet: 5000, joker: 4 },
      { game: "BACCARAT", resultName: "anyPair", min_bet: 1000, max_bet: 5000, joker: 4 },

       // BACCARAT 200–20000 (target 5)
      { game: "BACCARAT", resultName: "banker", min_bet: 200, max_bet: 20000, joker: 5 },
      { game: "BACCARAT", resultName: "player", min_bet: 200, max_bet: 20000, joker: 5 },
      { game: "BACCARAT", resultName: "tie", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "BACCARAT", resultName: "playerPair", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "BACCARAT", resultName: "bankerPair", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "BACCARAT", resultName: "supertwoSix", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "BACCARAT", resultName: "big", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "BACCARAT", resultName: "small", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "BACCARAT", resultName: "perfectPair", min_bet: 200, max_bet: 2000, joker: 5 },
      { game: "BACCARAT", resultName: "anyPair", min_bet: 200, max_bet: 2000, joker: 5 },

      // BACCARAT 300–30000 (target 6)
      { game: "BACCARAT", resultName: "banker", min_bet: 300, max_bet: 30000, joker: 6 },
      { game: "BACCARAT", resultName: "player", min_bet: 300, max_bet: 30000, joker: 6 },
      { game: "BACCARAT", resultName: "tie", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "BACCARAT", resultName: "playerPair", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "BACCARAT", resultName: "bankerPair", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "BACCARAT", resultName: "supertwoSix", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "BACCARAT", resultName: "big", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "BACCARAT", resultName: "small", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "BACCARAT", resultName: "perfectPair", min_bet: 300, max_bet: 3000, joker: 6 },
      { game: "BACCARAT", resultName: "anyPair", min_bet: 300, max_bet: 3000, joker: 6 },
    ];

    const resultsToInsert = [];

    for (const r of resultsData) {
      const result = await Result.findOne({ where: { key: r.resultName } });
      if (!result)
        throw new Error(`Result ${r.resultName} not found.`);

      const game = await Game.findOne({ where: { type: r.game } });
      if (!game)
        throw new Error(`Game ${r.game} not found.`);

      let rateLimit;

      if (r.game === "LONGHU" || r.game === "BACCARAT") {
        const rangeItem = range.find(x => x.target === r.joker);

        if (!rangeItem)
          throw new Error(`Range target ${r.joker} not found`);

        rateLimit = await RateLimit.findOne({
          where: {
            game_id: game.id,
            min_bet: rangeItem.min_bet,
            max_bet: rangeItem.max_bet,
          }
        });
      } 
      else {
        rateLimit = await RateLimit.findOne({
          where: {
            game_id: game.id,
            min_bet: r.min_bet,
            max_bet: r.max_bet,
          }
        });
      }

      if (!rateLimit)
        throw new Error(`RateLimit for ${r.game} min ${r.min_bet} max ${r.max_bet} not found.`);

      resultsToInsert.push({
        result_id: result.id,
        rate_limit_id: rateLimit.id,
        min_bet: r.min_bet,
        max_bet: r.max_bet,
        createdAt: timestamp,
        updatedAt: timestamp
      });
    }

    await queryInterface.bulkInsert("ResultRateLimits", resultsToInsert, {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("ResultRateLimits", null, {});
  }
};
