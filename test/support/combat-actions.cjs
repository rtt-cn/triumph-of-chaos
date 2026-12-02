"use strict"
// Exercise the public action protocol in older combat scenarios, choosing the
// first eligible unit for each step. Interactive choice/undo has dedicated tests.
exports.assignCombatLosses = function (rules, game) {
  for (let guard = 0; game.combat?.pendingLoss; guard++) {
    if (guard > 100) throw new Error("Combat losses did not finish")
    const actions = rules.view(game, game.active).actions
    if (actions.take_loss?.length) rules.action(game, game.active, "take_loss", actions.take_loss[0])
    else rules.action(game, game.active, "done_losses")
  }
}
