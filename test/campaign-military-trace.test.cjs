"use strict"
const { assignCombatLosses } = require("./support/combat-actions.cjs")
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")

function militaryTrace(seed) {
  const rules = subject("rules.js")
  const game = rules.setup(seed, "Campaign")
  rules.action(game, "WHITE", "next")
  for (let i = 0; i < 6; i++) {
    const side = game.active
    rules.action(game, side, "bid", rules.view(game, side).actions.bid[0])
  }
  for (let i = 0; i < 100 && ["political_select", "political_choice"].includes(game.phase); i++) {
    const side = game.active
    const actions = rules.view(game, side).actions
    const verb = actions.select_pc?.length ? "select_pc" : actions.political_choice?.length ? "political_choice" : "skip_choice"
    rules.action(game, side, verb, Array.isArray(actions[verb]) ? actions[verb][0] : undefined)
  }
  game.pieces = [
    { id: "red-army", name: "RED Army", type: "army", side: "RED", camp: "RED", faction: "Russian", zone_id: "zone-001", steps: 2, strength: 17, movement: 3, supplied: true, status: "full" },
    { id: "white-army", name: "WHITE Army", type: "army", side: "WHITE", camp: "WHITE", faction: "Siberian", zone_id: "zone-036", steps: 1, strength: 0, movement: 3, supplied: true, status: "full" }
  ]
  game.control["zone-001"] = "RED"
  game.control["zone-002"] = "RED"
  game.control["zone-036"] = "WHITE"
  game.hands.RED = ["action-red-10", "action-red-11"]
  rules.action(game, "WHITE", "pass")
  rules.action(game, "RED", "ops", "action-red-10")
  rules.action(game, "RED", "activate_move", "zone-001")
  rules.action(game, "RED", "end_activation")
  rules.action(game, "RED", "move", "red-army|zone-002")
  rules.action(game, "RED", "end_unit")
  if (game.actionContext.stage === "movement") rules.action(game, "RED", "end_movement")
  rules.action(game, "RED", "done")
  rules.action(game, "WHITE", "pass")
  rules.action(game, "RED", "ops", "action-red-11")
  rules.action(game, "RED", "activate_combat", "zone-002")
  rules.action(game, "RED", "end_activation")
  rules.action(game, "RED", "end_movement")
  rules.action(game, "RED", "attack", "zone-002|zone-036")
  assignCombatLosses(rules, game)
  rules.action(game, "RED", "advance", "red-army|zone-036")
  if (game.actionContext.stage === "movement") rules.action(game, "RED", "end_movement")
  rules.action(game, "RED", "done")
  const battle = structuredClone(game.combatLog)
  for (let step = 0; step < 10000 && game.result === null; step++) {
    const side = game.active
    const actions = rules.view(game, side).actions
    const verb = ["next", "bid", "select_pc", "political_choice", "skip_choice", "pass", "done"].find(name => actions?.[name] === 1 || Array.isArray(actions?.[name]) && actions[name].length)
    assert.ok(verb, `No continuation at turn ${game.turn}, ${game.phase}`)
    rules.action(game, side, verb, Array.isArray(actions[verb]) ? actions[verb][0] : undefined)
  }
  assert.ok(game.result)
  return { game, battle }
}

test("campaign: a real move, CRT battle and advance persist through all 16 turns", () => {
  const { game, battle } = militaryTrace(14327)
  assert.equal(game.turn, 16)
  assert.ok(battle.length > 0)
  assert.equal(game.pieces.find(piece => piece.id === "red-army").zone_id, "zone-036")
  assert.equal(game.control["zone-036"], "RED")
  assert.ok(game.log.some(line => /moved RED Army from 701 Petrograd to 702 Gatchina/i.test(line)))
  assert.ok(game.log.some(line => /battle from 702 Gatchina to 703 Yamburg/i.test(line)))
  assert.ok(Object.keys(game.resourceLedger).length >= 16)
})

test("campaign: military trace is byte-identical for the same seed and choices", () => {
  const a = militaryTrace(8128)
  const b = militaryTrace(8128)
  assert.deepEqual(b, a)
})
