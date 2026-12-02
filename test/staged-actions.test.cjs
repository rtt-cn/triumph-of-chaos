"use strict"
const test = require("node:test")
const assert = require("node:assert/strict")
const rules = require("../rules.js")
function scenario() {
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "action"; game.active = "RED"; game.actionRound = 1
  game.hands.RED = ["action-red-10"]
  game.pieces = [
    { id: "r1", name: "RED Army", side: "RED", camp: "RED", faction: "Russian", type: "army", zone_id: "zone-001", strength: 17, steps: 2, movement: 3 },
    { id: "r2", name: "RED Corps", side: "RED", camp: "RED", faction: "Russian", type: "corps", zone_id: "zone-001", strength: 2, steps: 2, movement: 3 },
    { id: "r3", name: "RED Assault", side: "RED", camp: "RED", faction: "Russian", type: "army", zone_id: "zone-037", strength: 17, steps: 2, movement: 3 },
    { id: "w1", name: "WHITE Army", side: "WHITE", camp: "WHITE", faction: "Siberian", type: "army", zone_id: "zone-036", strength: 0, steps: 1 }
  ]
  game.control["zone-001"] = game.control["zone-002"] = game.control["zone-037"] = "RED"
  game.control["zone-036"] = "WHITE"
  return game
}
const act = (g, verb, arg) => rules.action(g, g.active, verb, arg)
const actions = g => rules.view(g, g.active).actions
test("OPS sequence: finish all activation before movement, and all movement before combat", () => {
  const g = scenario()
  g.pieces.find(p => p.id === "r3").zone_id = "zone-056"
  act(g, "ops", "action-red-10"); act(g, "activate_move", "zone-001"); act(g, "activate_combat", "zone-056")
  assert.equal(actions(g).move, undefined); assert.equal(actions(g).attack, undefined)
  assert.throws(() => act(g, "move", "r1|zone-002"), /Illegal/)
  act(g, "end_activation")
  assert.equal(actions(g).activate_move, undefined); assert.equal(actions(g).attack, undefined)
  assert.ok(actions(g).move.includes("r1|zone-002"))
  act(g, "move", "r1|zone-002")
  assert.ok(actions(g).move.every(token => token.startsWith("r1|")))
  act(g, "end_unit")
  assert.ok(actions(g).move.every(token => !token.startsWith("r1|")))
  assert.equal(actions(g).end_movement, undefined)
  act(g, "end_move_space")
  act(g, "end_movement")
  assert.deepEqual(g.actionContext.moveZones, [])
  assert.equal(actions(g).move, undefined); assert.equal(actions(g).activate_move, undefined)
  assert.equal(actions(g).done, 1)
})
test("OPS markers: finishing an activated movement space removes only its marker, and undo restores it", () => {
  const g = scenario()
  act(g, "ops", "action-red-10"); act(g, "activate_move", "zone-001"); act(g, "activate_move", "zone-037")
  act(g, "end_activation"); act(g, "move", "r1|zone-002"); act(g, "end_unit")
  const previous = structuredClone(g)
  act(g, "end_move_space")
  assert.deepEqual(g.actionContext.moveZones, ["zone-037"])
  act(g, "undo"); assert.deepEqual(g, previous)
})
test("undo restores card, CV, location, control and log until the action is submitted", () => {
  const g = scenario(), original = structuredClone(g)
  act(g, "ops", "action-red-10"); act(g, "activate_move", "zone-001"); act(g, "end_activation")
  const beforeMove = structuredClone(g)
  act(g, "move", "r1|zone-002"); act(g, "undo")
  assert.deepEqual(g, beforeMove)
  while (actions(g).undo) act(g, "undo")
  assert.deepEqual(g, original)
  act(g, "ops", "action-red-10"); act(g, "end_activation"); act(g, "end_movement"); act(g, "done")
  assert.equal(g.active, "WHITE"); assert.equal(actions(g).undo, undefined); assert.equal(g.undo.length, 0)
})
test("undo is private to the active player and cannot cross a combat dice roll", () => {
  const g = scenario()
  g.pieces[0].zone_id = "zone-002"
  act(g, "ops", "action-red-10"); act(g, "activate_combat", "zone-002"); act(g, "end_activation"); act(g, "end_movement")
  assert.equal(actions(g).undo, 1)
  assert.equal(rules.view(g, "Observer").actions, undefined)
  assert.throws(() => rules.action(g, "WHITE", "undo"), /active player/)
  const seed = g.seed
  act(g, "attack", "zone-002|zone-036")
  assert.notEqual(g.seed, seed); assert.equal(g.undo.length, 0); assert.equal(actions(g).undo, undefined)
  assert.throws(() => act(g, "undo"), /Illegal/)
})
test("legacy in-progress OPS save still accepts its original action protocol", () => {
  const g = scenario()
  act(g, "ops", "action-red-10")
  delete g.actionContext.stage
  act(g, "activate_move", "zone-001")
  assert.ok(actions(g).move.includes("r1|zone-002"))
  act(g, "move", "r1|zone-002"); act(g, "done")
  assert.equal(g.active, "WHITE")
})
test("recycled action decks stay serializable for later-turn undo snapshots", () => {
  const g = rules.setup(14327, "Campaign")
  g.hands = { RED: [], WHITE: [] }; g.actionDecks = { RED: [], WHITE: [] }
  const pool = require("../lib/cards.js")
  for (const side of ["RED", "WHITE"]) {
    g.addedActionCards[side] = pool.eligibleActionCards(side, 3).map(c => c.id)
    g.discard[side] = g.addedActionCards[side].slice()
  }
  rules.prepareTurn(g, 3)
  assert.ok(g.actionDecks.RED.length > 0)
  assert.doesNotThrow(() => structuredClone(g))
  g.phase = g.state = "action"; g.actionRound = 1
  act(g, "ops", g.hands[g.active][0]); act(g, "undo")
  assert.equal(g.actionContext, undefined)
})
