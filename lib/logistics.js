"use strict"
const map = require("./map.js")

function logisticsOrder() {
  return ["major_power_withdrawal", "attrition_and_control", "faction_conquest", "white_linkup", "vp_and_infighting", "automatic_victory", "rs_expenditure", "wrap_up"]
}
function reachable(start, edges) {
  const seen = new Set(start), queue = [...start]
  for (let i = 0; i < queue.length; ++i)
    for (const [a, b] of edges) {
      const next = a === queue[i] ? b : b === queue[i] ? a : null
      if (next && !seen.has(next)) { seen.add(next); queue.push(next) }
    }
  return seen
}
function supplyStatus(graph, zone) {
  const full = reachable(graph.sources, graph.confirmedEdges || [])
  if (full.has(zone)) return "full"
  const limited = reachable([...full], graph.limitedEdges || [])
  return limited.has(zone) ? "limited" : "out"
}
function resolveSupplyEffects({ status, attritionSupply }) {
  return { effectiveStatus: status, attritionElimination: status === "out" && !attritionSupply, activationPenalty: status !== "full", combatPenalty: status !== "full" }
}
function resolveAttritionAndControl(game, zones) {
  // Evaluate from one snapshot so a later zone cannot alter an earlier check.
  const before = structuredClone(game)
  const changes = []
  for (const zone of zones) {
    const occupying = before.pieces.filter(piece => piece.zone_id === zone)
    if (!occupying.length) continue
    const camp = occupying[0].camp
    if (camp && camp !== before.control[zone]) changes.push([zone, camp])
  }
  for (const [zone, camp] of changes.sort(([a], [b]) => a.localeCompare(b))) game.control[zone] = camp
  return game
}
const SR = {
  2: { corps: 2, armies: 0, leaders: 0 },
  3: { corps: 3, armies: 1, leaders: 1 },
  4: { corps: 4, armies: 1, leaders: 1 },
  5: { corps: 5, armies: 1, leaders: 1 }
}
function srAllowance(cv) { if (!SR[cv]) throw new RangeError("CV has no SR allowance"); return { ...SR[cv] } }
function canStrategicRedeploy({ from, to }) {
  if (!from || !to) return false
  const graph = map.createMap()
  const rail = graph.edges.filter(edge => edge.type === "rail").map(edge => [edge.from, edge.to])
  return reachable([from], rail).has(to)
}
function canSpendRS({ dotted, action, available, cost, side, faction, turnRestrictions, spentThisTurn = 0 }) {
  if (turnRestrictions?.allReplacementSpendingBlocked) return false
  if (side === "WHITE" && turnRestrictions?.whiteRSCap !== undefined && spentThisTurn + cost > turnRestrictions.whiteRSCap) return false
  if (side === "RED" && faction && turnRestrictions?.redFactionRSBlocked) return false
  if (dotted && action === "rebuild") return false
  if (dotted && action === "repair" && faction === "Central Powers" && cost !== 2) return false
  return available >= cost
}
function replacementBudget({ printedRS, rcBonus = 0, factionBonus = 0, penalties = 0 }) { return Math.max(0, printedRS + rcBonus + factionBonus - penalties) }
function portCorruption({ die, port, kolchakInactive = false }) {
  const modified = die + (port === "Vladivostok" ? kolchakInactive ? 2 : 1 : 0)
  return modified >= 7 ? 2 : modified === 6 ? 1 : 0
}
function leaderRecovers(die) { return die === 1 || die === 6 }
function wrapUpRoll(kind, { turn, die, occupiesVC = false }) {
  if (kind === "far_east") return { remove: turn >= 10 && die === 1 }
  if (kind === "green") return { remove: die <= 2 }
  if (kind === "insurrection") return { remove: die === 1 && !occupiesVC }
  throw new Error(`Unknown wrap-up roll: ${kind}`)
}
function resolveWrapUp({ turn, units, dice }) {
  const removed = []
  for (const unit of units) {
    if (unit.kind === "foreign" && ["Japan", "China", "Mongolia"].includes(unit.faction) &&
      (unit.faction !== "Mongolia" || unit.camp === "RED") && wrapUpRoll("far_east", { turn, die: dice.foreign }).remove)
      removed.push(unit.id)
    if (unit.kind === "green" && wrapUpRoll("green", { die: dice[unit.id] }).remove) removed.push(unit.id)
    if (unit.kind === "insurrection" && !unit.occupiesVC &&
      wrapUpRoll("insurrection", { die: dice[unit.id] }).remove) removed.push(unit.id)
  }
  return { removed }
}
function resolveRepublicWrapUp({ faction, outsideHome, die }) {
  const { republicOutOfHomeCheck } = require("./factions.js")
  return { eliminated: republicOutOfHomeCheck({ faction, outsideHome }).required && die === 1 }
}
function factionSupplyStatus({ faction, side, inHomeRegion, networkStatus }) {
  return faction === "Transcaucasia" && side === "RED" && inHomeRegion ? "full" : networkStatus
}
function replacementRules(options) {
  const keys = ["home_region_rs_loss", "enemy_home_region_rs_bonus", "white_spends_rs_first", "vinny_ip_limit"]
  return { enabledOptions: keys.filter(key => options[key] === true) }
}
function optionReplacementBudget(base, state, options) {
  return Object.fromEntries(["RED", "WHITE"].map(side => [side, Math.max(0,
    (base[side] || 0) - (options.home_region_rs_loss ? state.homeRegionsWithoutVC?.[side] || 0 : 0) +
    (options.enemy_home_region_rs_bonus ? state.enemyHomeVCs?.[side] || 0 : 0))]))
}
function replacementSpendOrder(options) { return options.white_spends_rs_first ? ["WHITE", "RED"] : ["RED", "WHITE"] }
function resolveCampaignSupply(graph, units) {
  return { units: units.map(unit => { const status = supplyStatus(graph, unit.zone_id)
    const effects = resolveSupplyEffects({ status, attritionSupply: unit.attritionSupply })
    return { ...unit, status, eliminated: effects.attritionElimination, activationPenalty: effects.activationPenalty, combatPenalty: effects.combatPenalty }
  }) }
}

module.exports = { logisticsOrder, supplyStatus, resolveSupplyEffects, resolveAttritionAndControl, srAllowance, canStrategicRedeploy, canSpendRS, replacementBudget, portCorruption, leaderRecovers, wrapUpRoll, resolveWrapUp, resolveRepublicWrapUp, factionSupplyStatus, replacementRules, optionReplacementBudget, replacementSpendOrder, resolveCampaignSupply }
