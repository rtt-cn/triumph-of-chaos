"use strict"
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")

test("combat: army and corps CRT cells match visual transcription", () => {
  const combatResult = subject("lib/combat.js", "combatResult")
  assert.equal(combatResult("army", 1, 0), 0)
  assert.equal(combatResult("army", 6, 17), 9)
  assert.equal(combatResult("army", 4, 9), 5)
  assert.equal(combatResult("corps", 1, 2), 0)
  assert.equal(combatResult("corps", 6, 7), 4)
})

test("combat: attack sequence resolves movement before all combat declarations", () => {
  const phaseOrder = subject("lib/combat.js", "phaseOrder")
  const order = phaseOrder()
  assert.ok(order.indexOf("movement") < order.indexOf("combat_declaration"))
  assert.ok(order.indexOf("losses") < order.indexOf("retreat"))
  assert.ok(order.indexOf("retreat") < order.indexOf("advance"))
})

test("combat: army participation chooses army CRT, corps-only uses corps CRT", () => {
  const selectTable = subject("lib/combat.js", "selectTable")
  assert.equal(selectTable([{ type: "army" }, { type: "corps" }]), "army")
  assert.equal(selectTable([{ type: "corps" }]), "corps")
})

test("combat: special-asset surprise requires strictly more attacker assets", () => {
  const specialAssetSurprise = subject("lib/combat.js", "specialAssetSurprise")
  assert.equal(specialAssetSurprise({ attackerAssets: 1, defenderAssets: 1, roll: 1 }).eligible, false)
  assert.equal(specialAssetSurprise({ attackerAssets: 2, defenderAssets: 1, roll: 4 }).firstFire, "attacker")
  assert.equal(specialAssetSurprise({ attackerAssets: 2, defenderAssets: 1, roll: 6 }).firstFire, "defender")
})

test("combat: cavalry surprise is unavailable in mud, river crossing or non-clear terrain", () => {
  const canCavalrySurprise = subject("lib/combat.js", "canCavalrySurprise")
  const base = { mud: false, terrain: "clear", riverCrossing: false, attackerCavalry: 2, defenderCavalry: 1, cavalryLeader: true }
  assert.equal(canCavalrySurprise(base), true)
  for (const change of [{ mud: true }, { terrain: "forest" }, { riverCrossing: true }, { cavalryLeader: false }])
    assert.equal(canCavalrySurprise({ ...base, ...change }), false)
})

test("combat: terrain shifts are capped and only one negative terrain shift counts", () => {
  const columnShifts = subject("lib/combat.js", "columnShifts")
  assert.equal(columnShifts({ attacker: true, marsh: true, river: true, outOfSupply: true, affectedSteps: 2, totalSteps: 3 }), -2)
  assert.equal(columnShifts({ attacker: true, marsh: true, affectedSteps: 1, totalSteps: 3 }), 0)
})

test("combat: losses are allocated defender first and both fire results are retained", () => {
  const resolveFire = subject("lib/combat.js", "resolveFire")
  const result = resolveFire({ attackerStrength: 9, defenderStrength: 6, attackerRoll: 4, defenderRoll: 3 })
  assert.equal(result.defenderLoss, 5)
  assert.equal(result.attackerLoss, 4)
  assert.deepEqual(result.lossOrder, ["defender", "attacker"])
})

test("combat: cancel-retreat results include extra loss on 1-3 and 6", () => {
  const cancelRetreat = subject("lib/combat.js", "cancelRetreat")
  assert.deepEqual(cancelRetreat(1), { retreat: false, extraLoss: 1 })
  assert.deepEqual(cancelRetreat(5), { retreat: true, extraLoss: 0 })
  assert.deepEqual(cancelRetreat(6), { retreat: true, extraLoss: 1 })
})

test("combat: stacking checks ordinary spaces and boxes separately", () => {
  const canStack = subject("lib/combat.js", "canStack")
  assert.equal(canStack({ box: false, units: 3, armies: 2, leaders: 1 }), true)
  assert.equal(canStack({ box: false, units: 4, armies: 2 }), false)
  assert.equal(canStack({ box: true, units: 5, armies: 3 }), true)
  assert.equal(canStack({ box: true, units: 5, armies: 4 }), false)
})

test("combat: retreat and advance may use only confirmed legal map edges", () => {
  const legalRetreats = subject("lib/combat.js", "legalRetreats")
  const result = legalRetreats({ from: "zone-003", side: "RED", candidateSpaces: ["zone-005"] })
  assert.deepEqual(result, [])
})

test("combat: Krasnov carries FAQ-corrected cavalry leader capability", () => {
  const leaderCapabilities = subject("lib/combat.js", "leaderCapabilities")
  assert.equal(leaderCapabilities("Krasnov").cavalry, true)
})

test("combat: a leader may use special capability once per action round", () => {
  const useLeaderCapability = subject("lib/combat.js", "useLeaderCapability")
  const state = { round: 3, usedLeaderCapabilities: {} }
  useLeaderCapability(state, "Krasnov", "cavalry_surprise")
  assert.throws(() => useLeaderCapability(state, "Krasnov", "cavalry_surprise"))
})
