"use strict"

const VP_SOURCE = "Supplement §14.3 pp.6–7"
function victoryPoints(parts) {
  const entries = Object.entries(parts).map(([key, value]) => ({ key, value, source_ref: VP_SOURCE }))
  return { total: entries.reduce((sum, entry) => sum + entry.value, 0), entries }
}
function earlyVictory(state) {
  if (state.die === 1) return { winner: null }
  const whiteHome = state.controlsAllWhiteHome || state.polishVCSubstitution
  const redHome = state.controlsAllRedHome && state.ukrainianVCs === 2
  const threshold = state.enemyHomeVCs >= 5 || state.vp >= 35
  const successfulDie = (state.die || 0) + (state.modifier || 0) >= 5
  if (!successfulDie) return { winner: null }
  if (state.side === "WHITE" && whiteHome && (threshold || state.controlsMoskva || state.controlsPetrograd)) return { winner: "WHITE" }
  if (state.side === "RED" && redHome && (threshold || state.controlsAllWhiteHomeExceptFarEast)) return { winner: "RED" }
  return { winner: null }
}
function finalVictory({ turn, polishPeace, polandOutsideVC, ukrainianVCs, omsk, sevastopol }) {
  if (turn !== 16) throw new Error("Final victory applies only on turn 16")
  return (polishPeace || !polandOutsideVC) && ukrainianVCs === 2 && omsk === "RED" && sevastopol === "RED" ? "RED" : "WHITE"
}
function declareVictory(game, winner, message) {
  if (game.result !== null) throw new Error("Game is already over")
  game.result = winner
  game.active = "None"
  game.log.push(message)
  return game
}
function resolvePolishPeace(game, { trigger, die, redPolishVCs = 0, consecutiveTurns = 1, repairDie } = {}) {
  game.politics ??= {}
  if (game.politics.polishPeace?.settled) return { peace: true, vpAwarded: 0, alreadySettled: true }
  const outside = game.politics.polandOutsideVCs?.length || 0
  const whiteSuccess = trigger === "WHITE_AC46" && die <= outside
  const redSuccess = trigger === "RED_VC" && (redPolishVCs >= 2 ||
    redPolishVCs === 1 && die <= Math.max(1, consecutiveTurns))
  if (!whiteSuccess && !redSuccess) return { peace: false, vpAwarded: 0 }
  const white = whiteSuccess
  const factions = white ? ["Poland", "West Ukraine", "Belarus", "Lithuania"] : ["Poland"]
  game.politics.fcm ??= {}
  for (const faction of factions) {
    game.politics.fcm[faction] ??= {}
    game.politics.fcm[faction].control = "NEUTRAL"
    game.politics.fcm[faction].permanentlyNeutral = true
  }
  const vpAwarded = white ? Math.min(16, 2 * (game.politics.polishControlledVCs?.length || 0)) : 0
  game.vp += vpAwarded
  game.politics.polishPeace = {
    settled: true, triggeredBy: white ? "WHITE" : "RED", closedRegions: factions,
    westernAlliesWithdrawn: !white, whitePortRCCapacity: white ? null : 0,
    redVPPerTurn: white ? 0 : 4, closedVCsNoLongerScore: white
  }
  for (const piece of game.pieces || []) if (factions.includes(piece.region)) {
    const destination = Object.keys(game.control || {}).sort().find(zone => game.control[zone] === (piece.side || piece.camp) &&
      !(game.pieces || []).some(other => other !== piece && other.zone_id === zone && other.region && factions.includes(other.region)))
    piece.zone_id = destination || "reserve"
  }
  return { peace: true, vpAwarded, immediateRepairRS: white ? 0 : Math.max(3, repairDie || 1) }
}

module.exports = { victoryPoints, earlyVictory, finalVictory, declareVictory, resolvePolishPeace }
