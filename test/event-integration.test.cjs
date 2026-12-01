"use strict"
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")

test("RTT events: both players can play a hand card and its effect persists through JSON replay", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "action"
  game.actionRound = 1
  game.hands.WHITE = ["action-white-03"]
  game.hands.RED = ["action-red-10"]
  const whiteOption = rules.view(game, "WHITE").actions.event.find(id => id === "action-white-03")
  assert.ok(whiteOption)
  rules.action(game, "WHITE", "event", whiteOption)
  assert.equal(game.reinforcementTrack.WHITE, 1)
  assert.ok(game.log.includes("• WHITE reinforcement track: +1 (0 → 1)."))
  assert.equal(game.hands.WHITE.length, 0)
  assert.ok(game.discard.WHITE.includes("action-white-03"))
  assert.equal(game.active, "RED")
  const redOption = rules.view(game, "RED").actions.event.find(id => id === "action-red-10")
  assert.ok(redOption)
  rules.action(game, "RED", "event", redOption)
  assert.equal(game.reinforcementTrack.RED, 1)
  assert.equal(game.actionRound, 2)
  assert.deepEqual(JSON.parse(JSON.stringify(game)), game)
})

test("RTT event log identifies each placed unit and the printed space", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "action"
  game.active = "RED"
  game.actionRound = 1
  game.hands.RED = ["action-red-07"]
  const start = game.log.length
  rules.action(game, "RED", "event", "action-red-07")
  assert.deepEqual(game.log.slice(start, -1), [
    "RED played R07 as an event.",
    "• Placed Cavalry corps 1 (RED) at 701 Petrograd.",
    "• Placed Cavalry corps 2 (RED) at 701 Petrograd.",
    "• Placed South Urals Army (RED) at 701 Petrograd.",
    "• Discarded R07."
  ])
  game.pieces = game.pieces.filter(piece => piece.sourceEvent !== "action-red-07")
  assert.ok(rules.view(game, "WHITE").deployedReinforcements["action-red-07:South Urals Army"])
})

test("RTT event log shows a failed die roll without counting initialization as an effect", () => {
  const rules = subject("rules.js")
  const rng = subject("lib/pog-core.js").createRng
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "action"
  game.actionRound = 1
  game.hands.WHITE = ["action-white-13"]
  while (rng(game.seed).rollDie() === 1) game.seed++
  const die = rng(game.seed).rollDie()
  const start = game.log.length
  rules.action(game, "WHITE", "event", "action-white-13")
  assert.deepEqual(game.log.slice(start, -1), [
    "WHITE played W13 as an event.", `• Rolled ${die}.`, "• No additional effect.", "• Discarded W13."
  ])
})

test("RTT events: an unowned card or forged action ID cannot be submitted", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "action"
  game.hands.WHITE = ["action-white-03"]
  const before = structuredClone(game)
  assert.throws(() => rules.action(game, "WHITE", "event", "action-red-10"))
  assert.deepEqual(game, before)
  const option = rules.view(game, "WHITE").actions.event[0]
  assert.throws(() => rules.action(game, "WHITE", "event", `${option}@zone-999`))
  assert.deepEqual(game, before)
})

test("RTT events: fixed seed and identical card decisions produce identical effects", () => {
  const rules = subject("rules.js")
  const left = rules.setup(271828, "Campaign")
  left.phase = left.state = "action"
  left.hands.WHITE = ["action-white-03"]
  const right = structuredClone(left)
  const option = rules.view(left, "WHITE").actions.event[0]
  rules.action(left, "WHITE", "event", option)
  rules.action(right, "WHITE", "event", option)
  assert.deepEqual(left, right)
})
