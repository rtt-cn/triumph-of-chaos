"use strict"
const data = require("../data.js")
const map = require("./map.js")

const armyColumns = [0, 1, 2, 3, 4, 5, 6, 9, 12, 15, 17]
const corpsColumns = [0, 1, 2, 3, 4, 5, 6, 7]

function combatResult(table, die, strength) {
  if (!Number.isInteger(die) || die < 1 || die > 6 || strength < 0) throw new RangeError("Invalid CRT index")
  const columns = table === "army" ? armyColumns : table === "corps" ? corpsColumns : null
  if (!columns) throw new Error(`Unknown CRT: ${table}`)
  let index = 0
  for (let i = 0; i < columns.length; ++i) if (strength >= columns[i]) index = i
  return data.tables.combat[table][die - 1][index]
}
function shiftedStrength(table, strength, shift) {
  const columns = table === "army" ? armyColumns : table === "corps" ? corpsColumns : null
  if (!columns) throw new Error(`Unknown CRT: ${table}`)
  let index = 0
  for (let i = 0; i < columns.length; i++) if (strength >= columns[i]) index = i
  return columns[Math.max(0, Math.min(columns.length - 1, index + shift))]
}
function phaseOrder() {
  return ["activation", "movement", "combat_declaration", "special_assets", "leader_actions", "drm", "fire", "victory", "losses", "counterattack", "retreat", "advance"]
}
function selectTable(units) { return units.some(unit => unit.type === "army") ? "army" : "corps" }
function specialAssetSurprise({ attackerAssets, defenderAssets, roll }) {
  if (attackerAssets <= defenderAssets) return { eligible: false, firstFire: null }
  return { eligible: true, firstFire: roll <= 4 ? "attacker" : roll === 6 ? "defender" : null, attackerAssetLoss: roll === 5 }
}
function canCavalrySurprise({ mud, terrain, riverCrossing, attackerCavalry, defenderCavalry, cavalryLeader }) {
  return !mud && terrain === "clear" && !riverCrossing && attackerCavalry > defenderCavalry && !!cavalryLeader
}
function columnShifts({ attacker, marsh, river, mountain, desert, fortress, limitedSupply, outOfSupply, affectedSteps = 0, totalSteps = 1 }) {
  if (!attacker) return (fortress ? 1 : 0) - (outOfSupply ? 1 : 0)
  const terrain = affectedSteps * 2 >= totalSteps && (marsh || river || mountain || desert || fortress) ? 1 : 0
  const supply = outOfSupply ? 2 : limitedSupply ? 1 : 0
  const shifts = Math.min(2, terrain + supply)
  return shifts ? -shifts : 0
}
function resolveFire({ attackerStrength, defenderStrength, attackerRoll, defenderRoll }) {
  return {
    defenderLoss: combatResult("army", attackerRoll, attackerStrength),
    attackerLoss: combatResult("army", defenderRoll, defenderStrength),
    lossOrder: ["defender", "attacker"]
  }
}
function cancelRetreat(die) {
  if (die < 1 || die > 6) throw new RangeError("Invalid retreat roll")
  return { retreat: die >= 4, extraLoss: die <= 3 || die === 6 ? 1 : 0 }
}
function canStack({ box, units, armies }) { return box ? units <= 5 && armies <= 3 : units <= 3 && armies <= 2 }
function legalRetreats({ from, side, candidateSpaces }) { return candidateSpaces.filter(to => map.isLegalStep({ from, to, side })) }
function leaderCapabilities(name) { return { cavalry: name === "Krasnov" } }
function useLeaderCapability(state, leader, capability) {
  if (state.politics?.turnRestrictions?.donCossackLeaderAbilitiesBlocked && ["Krasnov", "Bogayevsky"].includes(leader))
    throw new Error("Don Cossack leader capabilities are blocked this turn")
  state.usedLeaderCapabilities ??= {}
  const key = `${state.round}:${leader}`
  if (state.usedLeaderCapabilities[key]) throw new Error("Leader ability already used this round")
  state.usedLeaderCapabilities[key] = capability
}
function whiteTideModifier({ white_tide, side, qualifying }) { return white_tide && side === "WHITE" && qualifying ? 1 : 0 }
function whiteTideQualifies(game, attackers) {
  if (!game.options?.white_tide || game.turn < 3 || !game.whiteTideQualified || game.whiteTideLost ||
    game.events?.wrangelEliminated || game.vcMarkers.WHITE < game.vcMarkers.RED) return false
  if (!game.events?.wrangelArrived && !game.pieces?.some(piece => /^Wrangel\b/.test(piece.name))) return false
  return attackers.some(piece => piece.cavalry && piece.cavalryLeader &&
    ["zone-304", "zone-235", "zone-242"].includes(piece.supplySource))
}
function drmsFromCM(attackerCM, defenderCM) {
  const difference = attackerCM - defenderCM
  if (!difference) return { attacker: 0, defender: 0 }
  if (difference > 0) return { attacker: 1, defender: difference >= 3 ? -1 : 0 }
  return { attacker: difference <= -3 ? -1 : 0, defender: 1 }
}

module.exports = { combatResult, shiftedStrength, phaseOrder, selectTable, specialAssetSurprise, canCavalrySurprise, columnShifts, resolveFire, cancelRetreat, canStack, legalRetreats, leaderCapabilities, useLeaderCapability, whiteTideModifier, whiteTideQualifies, drmsFromCM }
