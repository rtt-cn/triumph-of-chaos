"use strict"
const { assignCombatLosses } = require("./support/combat-actions.cjs")
const test = require("node:test")
const assert = require("node:assert/strict")
const rules = require("../rules.js")

// Designer FAQ 15.26 (errata-faq.md): attacking uncontrolled Major Powers
// immediately gives that faction to the enemy. Supplement 15.54 repeats this for CL.
for (const [attacker, faction, canonical] of [["WHITE", "CENTRAL_POWERS", "Central Powers"], ["RED", "Czech Legion", "Czech Legion"]]) {
  test(`campaign: ${attacker} attacking neutral ${canonical} gives the defender a player before retreat`, () => {
    const game = rules.setup(14327, "Campaign", {})
    const defender = attacker === "WHITE" ? "RED" : "WHITE"
    game.phase = game.state = "action"
    game.actionRound = 1
    game.active = attacker
    const card = attacker === "WHITE" ? "action-white-10" : "action-red-10"
    game.hands[attacker] = [card]
    game.politics.fcm[canonical] = { control: "NEUTRAL", position: "NEUTRAL" }
    game.pieces = [
      { id: "attacker", name: "Attacker", type: "army", side: attacker, camp: attacker, faction: "Russian", zone_id: "zone-001", steps: 9, strength: 1 },
      { id: "neutral", name: "Neutral army", type: "army", camp: null, faction, zone_id: "zone-002", steps: 9, strength: 1 },
      { id: "remote", name: "Remote faction army", type: "army", camp: null, faction, zone_id: "reserve", steps: 9, strength: 1 }
    ]
    game.control["zone-001"] = attacker
    game.control["zone-002"] = "NEUTRAL"
    game.control["zone-036"] = defender
    rules.action(game, attacker, "ops", card)
    rules.action(game, attacker, "activate_combat", "zone-001")
    rules.action(game, attacker, "end_activation")
    rules.action(game, attacker, "end_movement")
    assert.ok(rules.view(game, attacker).actions.attack.includes("zone-001|zone-002"))
    rules.action(game, attacker, "attack", "zone-001|zone-002")
    assignCombatLosses(rules, game)
    assert.equal(game.politics.fcm[canonical].control, defender)
    assert.equal(game.politics.fcm[canonical].position, `${defender}_CONTROL`)
    for (const unit of game.pieces.filter(p => p.faction === faction)) {
      assert.equal(unit.side, defender)
      assert.equal(unit.camp, defender)
    }
    assert.equal(game.active, defender)
    const actions = rules.view(game, defender).actions
    assert.ok(actions.retreat.length > 0)
    rules.action(game, defender, "retreat", actions.retreat[0])
    rules.action(game, defender, "done_retreat")
    assert.equal(game.active, attacker)
    assert.equal(game.result, null)
  })
}

test("campaign: political ownership supplies missing paper-unit allegiance for activation and retreat", () => {
  const game = rules.setup(14327, "Campaign", {})
  game.phase = game.state = "action"; game.active = "WHITE"; game.actionRound = 1
  game.hands.WHITE = ["action-white-10"]
  game.politics.fcm["Central Powers"] = { control: "RED", position: "RED_CONTROL" }
  game.pieces = [
    { id: "w", name: "WHITE", type: "army", side: "WHITE", faction: "Siberian", zone_id: "zone-001", steps: 9, strength: 1 },
    { id: "cp", name: "CP", type: "army", camp: null, faction: "CENTRAL_POWERS", zone_id: "zone-002", steps: 9, strength: 1 }
  ]
  game.control["zone-001"] = "WHITE"; game.control["zone-002"] = "RED"; game.control["zone-036"] = "RED"
  rules.action(game, "WHITE", "ops", "action-white-10")
  rules.action(game, "WHITE", "activate_combat", "zone-001")
  rules.action(game, "WHITE", "end_activation")
  rules.action(game, "WHITE", "end_movement")
  rules.action(game, "WHITE", "attack", "zone-001|zone-002")
  assignCombatLosses(rules, game)
  assert.equal(game.active, "RED")
  assert.equal(game.politics.fcm["Central Powers"].control, "RED")
  assert.ok(rules.view(game, "RED").actions.retreat.length)
})
