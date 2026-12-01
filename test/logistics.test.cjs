"use strict"
const test = require("node:test")
const { assert, subject, fixture } = require("./support/contract.cjs")

test("logistics: printed phase order resolves withdrawal through wrap-up", () => {
  const logisticsOrder = subject("lib/logistics.js", "logisticsOrder")
  assert.deepEqual(logisticsOrder(), [
    "major_power_withdrawal", "attrition_and_control", "faction_conquest",
    "white_linkup", "vp_and_infighting", "automatic_victory",
    "rs_expenditure", "wrap_up"
  ])
})

test("logistics: supply reports full, limited and out independently", () => {
  const supplyStatus = subject("lib/logistics.js", "supplyStatus")
  const graph = { sources: ["zone-001"], confirmedEdges: [["zone-001", "zone-002"]], limitedEdges: [["zone-002", "zone-036"]] }
  assert.equal(supplyStatus(graph, "zone-001", "RED"), "full")
  assert.equal(supplyStatus(graph, "zone-036", "RED"), "limited")
  assert.equal(supplyStatus(graph, "zone-005", "RED"), "out")
})

test("logistics: attrition supply prevents elimination but not activation/combat penalties", () => {
  const resolveSupplyEffects = subject("lib/logistics.js", "resolveSupplyEffects")
  const effects = resolveSupplyEffects({ status: "out", attritionSupply: true })
  assert.equal(effects.attritionElimination, false)
  assert.equal(effects.activationPenalty, true)
  assert.equal(effects.combatPenalty, true)
})

test("logistics: simultaneous attrition and control do not depend on processing order", () => {
  const resolveAttritionAndControl = subject("lib/logistics.js", "resolveAttritionAndControl")
  const state = fixture("base-state.json")
  const forward = resolveAttritionAndControl(structuredClone(state), ["zone-001", "zone-002"])
  const reverse = resolveAttritionAndControl(structuredClone(state), ["zone-002", "zone-001"])
  assert.deepEqual(forward, reverse)
})

test("logistics: SR allowance follows CV 2-5 table", () => {
  const srAllowance = subject("lib/logistics.js", "srAllowance")
  assert.deepEqual(srAllowance(2), { corps: 2, armies: 0, leaders: 0 })
  assert.equal(srAllowance(3).armies, 1)
  assert.equal(srAllowance(4).corps, 4)
  assert.equal(srAllowance(5).corps, 5)
})

test("logistics: strategic redeployment cannot traverse unconfirmed route", () => {
  const canStrategicRedeploy = subject("lib/logistics.js", "canStrategicRedeploy")
  assert.equal(canStrategicRedeploy({ from: "zone-003", to: "zone-005", side: "RED", type: "corps" }), false)
})

test("logistics: FAQ allows two RS to repair dotted unit but not rebuild it", () => {
  const canSpendRS = subject("lib/logistics.js", "canSpendRS")
  assert.equal(canSpendRS({ dotted: true, action: "repair", available: 2, cost: 2 }), true)
  assert.equal(canSpendRS({ dotted: true, action: "rebuild", available: 2, cost: 2 }), false)
})

test("logistics: RC and faction bonuses are accounted before RS spending", () => {
  const replacementBudget = subject("lib/logistics.js", "replacementBudget")
  assert.deepEqual(replacementBudget({ printedRS: 3, rcBonus: 2, factionBonus: 1, penalties: 1 }), 5)
})

test("logistics: port corruption die and Vladivostok modifiers are applied", () => {
  const portCorruption = subject("lib/logistics.js", "portCorruption")
  assert.equal(portCorruption({ die: 5, port: "ordinary" }), 0)
  assert.equal(portCorruption({ die: 6, port: "ordinary" }), 1)
  assert.equal(portCorruption({ die: 6, port: "Vladivostok", kolchakInactive: true }), 2)
})

test("logistics: FAQ leader recovery succeeds on natural 1 or 6", () => {
  const leaderRecovers = subject("lib/logistics.js", "leaderRecovers")
  assert.equal(leaderRecovers(1), true)
  assert.equal(leaderRecovers(6), true)
  for (const die of [2, 3, 4, 5]) assert.equal(leaderRecovers(die), false)
})

test("logistics: Far East and Green/Insurrection wrap-up rolls follow FAQ", () => {
  const wrapUpRoll = subject("lib/logistics.js", "wrapUpRoll")
  assert.equal(wrapUpRoll("far_east", { turn: 10, die: 1 }).remove, true)
  assert.equal(wrapUpRoll("far_east", { turn: 9, die: 1 }).remove, false)
  assert.equal(wrapUpRoll("green", { die: 2 }).remove, true)
  assert.equal(wrapUpRoll("insurrection", { die: 1, occupiesVC: false }).remove, true)
  assert.equal(wrapUpRoll("insurrection", { die: 1, occupiesVC: true }).remove, false)
})

test("logistics: all RS options alter only their named replacement rule", () => {
  const replacementRules = subject("lib/logistics.js", "replacementRules")
  for (const key of ["home_region_rs_loss", "enemy_home_region_rs_bonus", "white_spends_rs_first", "vinny_ip_limit"])
    assert.equal(replacementRules({ [key]: true }).enabledOptions.includes(key), true)
})
