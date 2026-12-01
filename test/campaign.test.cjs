"use strict"
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")
const { runCampaignTrace } = require("./support/campaign-driver.cjs")

const turns = [
  [1, "1918 Summer 1", 7, 5, true], [2, "1918 Summer 2", 8, 6, true],
  [3, "1918 Fall", 8, 6, true], [4, "1919 Winter", 7, 5, true],
  [5, "1919 Spring 1", 8, 6, true], [6, "1919 Spring 2", 8, 6, true],
  [7, "1919 Summer 1", 9, 7, true], [8, "1919 Summer 2", 9, 7, true],
  [9, "1919 Fall", 9, 7, true], [10, "1920 Winter", 6, 5, false],
  [11, "1920 Spring 1", 7, 6, false], [12, "1920 Spring 2", 8, 7, false],
  [13, "1920 Summer 1", 8, 7, false], [14, "1920 Summer 2", 8, 7, false],
  [15, "1920 Fall", 8, 7, false], [16, "1921 Winter", 6, 5, false]
]

test("campaign: exact 16-turn season, hand, round and politics schedule", () => {
  const data = subject("data.js")
  assert.deepEqual(data.turns.map(t => [t.number, t.season, t.handSize, t.actionRounds, t.politicalPhase]), turns)
})

test("campaign: opening has paper-map setup, 8/7 RC and 9/10 VC markers", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign", {})
  assert.equal(game.resources.RED, 8)
  assert.equal(game.resources.WHITE, 7)
  assert.equal(game.vcMarkers.RED, 9)
  assert.equal(game.vcMarkers.WHITE, 10)
  assert.ok(game.pieces.length > 0)
  assert.ok(game.control["zone-001"])
  assert.equal(game.setupAuthority, "paper_map_and_faq")
})

test("campaign: phases follow preparation, politics, action, logistics", () => {
  const phaseSequence = subject("rules.js", "phaseSequence")
  assert.deepEqual(phaseSequence(1), ["preparation", "politics", "action", "logistics"])
  assert.deepEqual(phaseSequence(10), ["preparation", "action", "logistics"])
})

test("campaign: WHITE plays before RED in each action round", () => {
  const activeOrder = subject("rules.js", "activeOrder")
  for (const turn of [1, 7, 16])
    assert.deepEqual(activeOrder(turn, 1), ["WHITE", "RED"])
})

test("campaign: preparation draws to printed hand size and adds year deck only at boundary", () => {
  const prepareTurn = subject("rules.js", "prepareTurn")
  const game = subject("rules.js").setup(14327, "Campaign", {})
  prepareTurn(game, 4)
  assert.equal(game.hands.RED.length, 7)
  assert.equal(game.hands.WHITE.length, 7)
  assert.ok(game.actionDecks.RED.some(card => card.era === 1919))
  assert.ok(!game.actionDecks.RED.some(card => card.era === 1920))
  prepareTurn(game, 10)
  assert.equal(game.hands.RED.length, 6)
  assert.ok(game.actionDecks.RED.some(card => card.era === 1920))
})

test("campaign: Spring 2 mud roll is seeded and recorded", () => {
  const prepareTurn = subject("rules.js", "prepareTurn")
  const game = subject("rules.js").setup(14327, "Campaign", {})
  prepareTurn(game, 6)
  assert.equal(typeof game.weather.mud, "boolean")
  assert.ok(game.log.some(entry => /mud|weather/i.test(entry)))
})

test("campaign: optional setup records losses and secret AC recovery in serializable state", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign", { optional_setup: true })
  assert.ok(game.optionalSetup.losses)
  assert.ok(game.optionalSetup.secretACRecovery)
  assert.deepEqual(JSON.parse(JSON.stringify(game)).optionalSetup, game.optionalSetup)
})

test("campaign: one fixed-seed action trace reaches turn 16 end with phase and ledger checks", () => {
  const trace = runCampaignTrace({ seed: 14327, scenario: "Campaign", policy: "first_legal", maxActions: 10000 })
  assert.deepEqual(trace.turns.map(t => t.number), turns.map(t => t[0]))
  assert.ok(trace.turns.every(t => t.phases.includes("preparation") && t.phases.includes("action") && t.phases.includes("logistics")))
  assert.ok(trace.turns.slice(0, 9).every(t => t.phases.includes("politics")))
  assert.ok(trace.turns.slice(9).every(t => !t.phases.includes("politics")))
  assert.ok(trace.turns.every(t => t.controlCount > 0 && t.handCount.RED >= 0 && t.handCount.WHITE >= 0 && t.resourceLedger && t.vpLedger && t.logLength > 0))
  assert.equal(trace.final.turn, 16)
  assert.ok(["RED", "WHITE"].includes(trace.final.result))
  assert.equal(trace.final.active, "None")
})

test("campaign: repeat trace with same seed and choices is byte-identical", () => {
  const one = runCampaignTrace({ seed: 512, scenario: "Campaign", policy: "first_legal", maxActions: 10000 })
  const two = runCampaignTrace({ seed: 512, scenario: "Campaign", policy: "first_legal", maxActions: 10000 })
  assert.deepEqual(two, one)
})

test("campaign: each isolated option and key combination can finish 16 turns", () => {
  const variants = [
    { leader_cards: true }, { optional_setup: true },
    { political_mode: "rulebook_random_1_to_3" }, { political_mode: "supplement_random_3" },
    { no_in_fighting: true }, { no_special_actions: true }, { white_tide: true },
    { home_region_rs_loss: true }, { enemy_home_region_rs_bonus: true },
    { white_spends_rs_first: true }, { vinny_ip_limit: true },
    { strict_in_fighting: true }, { makhno_goes_green: true },
    { leader_cards: true, white_tide: true, strict_in_fighting: true },
    { home_region_rs_loss: true, enemy_home_region_rs_bonus: true, white_spends_rs_first: true }
  ]
  for (const options of variants) {
    const trace = runCampaignTrace({ seed: 14327, scenario: "Campaign", options, policy: "first_legal", maxActions: 10000 })
    assert.equal(trace.final.turn, 16, JSON.stringify(options))
    assert.ok(["RED", "WHITE"].includes(trace.final.result), JSON.stringify(options))
    assert.deepEqual(trace.final.options, { ...trace.initial.options }, JSON.stringify(options))
  }
})
