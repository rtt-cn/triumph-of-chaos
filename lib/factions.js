"use strict"

const FACTIONS = [
  ...["Astrakhan", "Belarus", "Khiva", "Makhno", "Transcaucasia", "Turkistan", "Ukraine", "West Ukraine"].map(id => ({ id, category: "republic" })),
  ...["Estonia", "Finland", "Latvia", "Lithuania", "Poland"].map(id => ({ id, category: "country" })),
  ...["Britain", "Central Powers", "Czech Legion", "France", "USA"].map(id => ({ id, category: "major_power" }))
]

function canActivateTogether({ side, linkedUp, regions }) {
  if (side !== "WHITE" || linkedUp) return true
  const counts = new Map()
  for (const region of regions) counts.set(region, (counts.get(region) || 0) + 1)
  return [...counts.values()].filter(count => count > 1).length <= 1
}
const WHITE_HOME = {
  Siberian: ["Urals North", "Urals Central"],
  "Siberian Cossacks": ["Urals North", "Urals Central"],
  "Don Cossacks": ["Don"], AFSR: ["Don", "Kuban"]
}
function canOperateOutsideHome({ faction, region, linkedUp }) {
  return !!linkedUp || !WHITE_HOME[faction] || WHITE_HOME[faction].includes(region)
}
function canCooperate({ factions }) {
  return !(factions.includes("Ukraine") && factions.includes("Russian"))
}
function canTraceSupplyThrough({ faction, control }) {
  return faction === "Czech Legion" && control === "NEUTRAL"
}
function triggerPolishPeace({ cardEvent, redControlsPolishVCs }) {
  return cardEvent === "action-white-46" || !!redControlsPolishVCs
}
function resolveMakhnoConquest({ makhno_goes_green }) {
  return makhno_goes_green ? { control: "GREEN", removed: false } : { control: "CONQUERED", removed: true }
}
function setFactionControl(game, faction, control) {
  if (!FACTIONS.some(item => item.id === faction)) throw new Error(`Unknown faction: ${faction}`)
  if (!["NEUTRAL", "RED", "WHITE", "GREEN", "CONQUERED"].includes(control)) throw new Error("Invalid control")
  game.politics.fcm[faction] ??= {}
  game.politics.fcm[faction].control = control
}
function republicOutOfHomeCheck({ faction, outsideHome, exception }) {
  const exempt = ["Makhno", "Turkistan", "Khiva"].includes(faction)
  return { required: !!outsideHome && !exception && !exempt }
}
function resolveUkrainianVariableSetup({ rolls = {}, controllingSide = "WHITE" }) {
  // The FAQ replaces the obsolete REB CPBu counter with Peasant Army 3.
  const pieces = [1, 2, 3].map(number => ({
    name: `Peasant Army ${number}`, kind: "insurrection",
    roll: rolls[`peasant${number}`] ?? null,
    allegiance: rolls[`peasant${number}`] >= 6 ? "GREEN" :
      rolls[`peasant${number}`] >= 4 ? controllingSide === "WHITE" ? "RED" : "WHITE" : controllingSide
  }))
  return { pieces }
}
function resolveSRWithdrawal({ units, dice, pitModifier = 0, committedSide = null }) {
  const outcome = { RED: [], WHITE: [], eliminated: [] }
  for (const name of units) {
    if (name === "Kappel") { outcome.WHITE.push(name); continue }
    if (committedSide) { outcome[committedSide].push(name); continue }
    const die = dice[name]
    if (!Number.isInteger(die) || die < 1 || die > 6) throw new RangeError(`Missing withdrawal die for ${name}`)
    const adjusted = Math.max(1, Math.min(6, die + pitModifier))
    if (adjusted === 1) outcome.RED.push(name)
    else if (adjusted === 6) outcome.WHITE.push(name)
    else outcome.eliminated.push(name)
  }
  return outcome
}
function canViolateInFighting({ strict_in_fighting }) { return !strict_in_fighting }

module.exports = { FACTIONS, canActivateTogether, canOperateOutsideHome, canCooperate, canTraceSupplyThrough, triggerPolishPeace, resolveMakhnoConquest, setFactionControl, republicOutOfHomeCheck, resolveUkrainianVariableSetup, resolveSRWithdrawal, canViolateInFighting }
