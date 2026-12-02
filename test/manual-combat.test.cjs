"use strict"
const test = require("node:test")
const assert = require("node:assert/strict")
const rules = require("../rules.js")
const act = (g, verb, arg) => rules.action(g, g.active, verb, arg)
const actions = g => rules.view(g, g.active).actions
function battle() {
  const g = rules.setup(14327, "Campaign")
  g.phase = g.state = "action"; g.active = "RED"; g.actionRound = 1
  g.hands.RED = ["action-red-10"]
  g.pieces = [
    {id: "r", name: "RED army", side: "RED", faction: "Russian", type: "army", zone_id: "zone-002", strength: 17, steps: 9},
    {id: "w1", name: "WHITE first", side: "WHITE", faction: "Russian", type: "corps", zone_id: "zone-036", strength: 1, steps: 9},
    {id: "w2", name: "WHITE second", side: "WHITE", faction: "Russian", type: "corps", zone_id: "zone-036", strength: 1, steps: 9}
  ]
  g.control["zone-002"] = "RED"; g.control["zone-036"] = g.control["zone-056"] = "WHITE"
  act(g, "ops", "action-red-10"); act(g, "activate_combat", "zone-002")
  act(g, "end_activation"); act(g, "end_movement")
  return g
}
test("manual combat: dice do not apply losses; defender chooses each hit and can undo until confirming", () => {
  const g = battle(), before = structuredClone(g.pieces)
  act(g, "attack", "zone-002|zone-036")
  assert.deepEqual(g.pieces, before)
  assert.equal(g.active, "WHITE")
  assert.deepEqual(actions(g).take_loss, ["w1", "w2"])
  assert.equal(actions(g).done, undefined); assert.equal(actions(g).attack, undefined)
  assert.equal(rules.view(g, "RED").actions, undefined)
  assert.match(rules.view(g, "WHITE").prompt, /点击.*损失/)
  assert.ok(g.actionContext.combatZones.includes("zone-002"))
  const beforePick = structuredClone(g)
  act(g, "take_loss", "w2")
  assert.equal(g.pieces.find(p => p.id === "w1").steps, 9)
  assert.equal(g.pieces.find(p => p.id === "w2").steps, 8)
  act(g, "undo"); assert.deepEqual(g, beforePick)
  assert.throws(() => act(g, "take_loss", "r"), /Illegal/)
  assert.throws(() => act(g, "done_losses"), /Illegal/)
  while (actions(g).take_loss?.length) act(g, "take_loss", "w2")
  assert.equal(g.active, "WHITE"); assert.equal(actions(g).done_losses, 1)
  const restored = JSON.parse(JSON.stringify(g))
  act(restored, "done_losses"); act(g, "done_losses"); assert.deepEqual(restored, g)
  assert.equal(g.active, "RED"); assert.equal(actions(g).undo, undefined)
  assert.equal(g.combat.pendingLoss.side, "RED")
  while (actions(g).take_loss?.length) act(g, "take_loss", "r")
  act(g, "done_losses")
  assert.equal(g.active, "WHITE"); assert.ok(actions(g).retreat.length)
  assert.ok(g.actionContext.combatZones.includes("zone-002"))
  for (const id of ["w2", "w1"]) {
    const token = actions(g).retreat.find(t => t.startsWith(id + "|"))
    assert.ok(token); act(g, "retreat", token)
  }
  assert.equal(g.active, "WHITE"); assert.equal(actions(g).done_retreat, 1)
  assert.ok(actions(g).undo)
  act(g, "done_retreat")
  assert.equal(g.active, "RED"); assert.deepEqual(g.actionContext.combatZones, [])
})
test("manual combat: a forced elimination still requires clicking the unit", () => {
  const g = battle(); g.pieces = g.pieces.filter(p => p.id !== "w2")
  g.control["zone-056"] = "RED"
  act(g, "attack", "zone-002|zone-036")
  assert.ok(g.pieces.some(p => p.id === "w1"))
  while (g.combat.pendingLoss) {
    while (actions(g).take_loss?.length) act(g, "take_loss", actions(g).take_loss[0])
    act(g, "done_losses")
  }
  assert.deepEqual(actions(g).eliminate_unit, ["w1"])
  assert.ok(g.pieces.some(p => p.id === "w1"))
  act(g, "eliminate_unit", "w1")
  assert.equal(g.pieces.some(p => p.id === "w1"), false)
  act(g, "done_retreat")
  assert.equal(g.active, "RED")
  assert.ok(actions(g).advance.includes("r|zone-036"))
})
