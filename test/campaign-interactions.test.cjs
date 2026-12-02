"use strict"
const { assignCombatLosses } = require("./support/combat-actions.cjs")
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")

function actionGame(side = "RED", cardId = "action-red-10") {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "action"
  game.active = side
  game.actionRound = 1
  game.hands[side] = [cardId]
  game.pieces = [
    { id: "red-a", name: "RED Army", type: "army", side: "RED", camp: "RED", faction: "Russian", zone_id: "zone-001", steps: 2, strength: 9, movement: 3, status: "full", supplied: true },
    { id: "red-b", name: "RED corps", type: "corps", side: "RED", camp: "RED", faction: "Russian", zone_id: "zone-002", steps: 2, strength: 2, movement: 3, status: "full", supplied: true },
    { id: "white-a", name: "WHITE Army", type: "army", side: "WHITE", camp: "WHITE", faction: "Siberian", zone_id: "zone-036", steps: 2, strength: 2, movement: 3, status: "full", supplied: true }
  ]
  game.control["zone-001"] = "RED"
  game.control["zone-002"] = "RED"
  game.control["zone-036"] = "WHITE"
  return { rules, game }
}
const choices = (rules, game) => rules.view(game, game.active).actions.event_choice.map(token => ({ token, decision: JSON.parse(token) }))

test("campaign event: R1 offers both branches and waits for the player's choice", () => {
  const { rules, game } = actionGame("RED", "action-red-01")
  rules.action(game, "RED", "event", "action-red-01")
  assert.equal(game.active, "RED")
  assert.equal(game.hands.RED.includes("action-red-01"), true)
  assert.equal(game.pieces.some(piece => /^People's Army/.test(piece.name)), false)
  const options = choices(rules, game)
  assert.deepEqual(options.map(option => option.decision.branch).sort(), ["armies", "political"])
  rules.action(game, "RED", "event_choice", options.find(option => option.decision.branch === "political").token)
  assert.equal(game.politics.fcm.Ukraine.eligibleControl, "RED")
  assert.equal(game.pieces.some(piece => /^People's Army/.test(piece.name)), false)
  assert.equal(game.hands.RED.includes("action-red-01"), false)
  assert.equal(game.active, "WHITE")
})

test("campaign event: Switch Side targets are adjacent, eligible and individually selectable", () => {
  const { rules, game } = actionGame("WHITE", "action-white-15")
  game.pieces = [
    { id: "white-source", name: "WHITE Army", type: "army", side: "WHITE", faction: "Siberian", zone_id: "zone-036", steps: 2 },
    { id: "red-eligible", name: "RED Army", type: "army", side: "RED", faction: "Russian", zone_id: "zone-002", steps: 2 },
    { id: "red-protected", name: "Polish Army", type: "army", side: "RED", faction: "Poland", zone_id: "zone-056", steps: 2 }
  ]
  rules.action(game, "WHITE", "event", "action-white-15")
  const options = choices(rules, game)
  assert.deepEqual(options.map(option => option.decision.targetUnit), ["red-eligible"])
  rules.action(game, "WHITE", "event_choice", options[0].token)
  assert.equal(game.pieces.some(piece => piece.id === "red-eligible"), false)
  assert.equal(game.pieces.some(piece => piece.id === "red-protected"), true)
  assert.ok(game.pieces.some(piece => piece.name === "Switch Side Army" && piece.zone_id === "zone-002"))
})

test("campaign event: forged choice is rejected without changing game state", () => {
  const { rules, game } = actionGame("RED", "action-red-01")
  rules.action(game, "RED", "event", "action-red-01")
  assert.equal(game.pendingEvent.cardId, "action-red-01")
  const before = structuredClone(game)
  assert.throws(() => rules.action(game, "RED", "event_choice", JSON.stringify({ branch: "armies", targetSpace: "zone-999" })))
  assert.deepEqual(game, before)
})

test("campaign event: W53 repairs the selected eligible asset within its port area", () => {
  const { rules, game } = actionGame("WHITE", "action-white-53")
  game.ports = [{ id: "p1", area: "Baltic", control: "WHITE" }, { id: "p2", area: "Black Sea", control: "WHITE" }]
  game.specialAssets = { RED: [], WHITE: [
    { id: "baltic", area: "Baltic", status: "damaged" },
    { id: "black", area: "Black Sea", status: "damaged" }
  ] }
  rules.action(game, "WHITE", "event", "action-white-53")
  const options = choices(rules, game)
  assert.ok(options.some(option => option.decision.assetIds?.includes("black")))
  rules.action(game, "WHITE", "event_choice", options.find(option => option.decision.assetIds?.includes("black")).token)
  assert.equal(game.specialAssets.WHITE.find(asset => asset.id === "black").status, "full")
  assert.equal(game.specialAssets.WHITE.find(asset => asset.id === "baltic").status, "damaged")
})

test("campaign OPS: playing a card exposes its CV as activation budget", () => {
  const { rules, game } = actionGame()
  assert.ok(rules.view(game, "RED").actions.ops.includes("action-red-10"))
  rules.action(game, "RED", "ops", "action-red-10")
  assert.equal(game.actionContext.mode, "ops")
  assert.equal(game.actionContext.remainingCV, 4)
  assert.equal(game.active, "RED")
  assert.ok(game.discard.RED.includes("action-red-10"))
  assert.ok(rules.view(game, "RED").actions.activate_move.includes("zone-001"))
  assert.deepEqual({ ...subject("lib/campaign-actions.js").legal(game, "RED"), undo: 1 }, rules.view(game, "RED").actions)
})

test("campaign OPS: activated army moves over a confirmed route and spends one activation", () => {
  const { rules, game } = actionGame()
  rules.action(game, "RED", "ops", "action-red-10")
  rules.action(game, "RED", "activate_move", "zone-001")
  rules.action(game, "RED", "end_activation")
  assert.equal(game.actionContext.remainingCV, 3)
  assert.ok(rules.view(game, "RED").actions.move.includes("red-a|zone-002"))
  rules.action(game, "RED", "move", "red-a|zone-002")
  assert.equal(game.pieces.find(piece => piece.id === "red-a").zone_id, "zone-002")
  assert.equal(game.active, "RED")
  rules.action(game, "RED", "end_unit")
  if (rules.view(game, "RED").actions.end_move_space) rules.action(game, "RED", "end_move_space")
  if (game.actionContext.stage === "movement") rules.action(game, "RED", "end_movement")
  rules.action(game, "RED", "done")
  assert.equal(game.active, "WHITE")
})

test("campaign OPS: the same army may continue across confirmed edges until its movement allowance is spent", () => {
  const { rules, game } = actionGame()
  game.control["zone-037"] = "RED"
  rules.action(game, "RED", "ops", "action-red-10")
  rules.action(game, "RED", "activate_move", "zone-001")
  rules.action(game, "RED", "end_activation")
  rules.action(game, "RED", "move", "red-a|zone-002")
  assert.ok(rules.view(game, "RED").actions.move.includes("red-a|zone-037"))
  rules.action(game, "RED", "move", "red-a|zone-037")
  assert.equal(game.pieces.find(piece => piece.id === "red-a").zone_id, "zone-037")
  assert.equal(game.actionContext.movementBudget["red-a"], 1)
})

test("campaign supply: configured paper supply sources trace only friendly confirmed lines in Logistics", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "logistics"
  game.pieces = [
    { id: "fed", type: "corps", side: "RED", camp: "RED", zone_id: "zone-002", steps: 1 },
    { id: "cut-off", type: "corps", side: "RED", camp: "RED", zone_id: "zone-036", steps: 1 },
    { id: "exempt", type: "corps", side: "RED", camp: "RED", zone_id: "zone-036", steps: 1, attritionSupply: true }
  ]
  game.control["zone-001"] = game.control["zone-002"] = "RED"
  game.control["zone-036"] = "WHITE"
  game.supplySources = { RED: ["zone-001"], WHITE: [] }
  game.supplyCoverage = "complete"
  rules.action(game, "WHITE", "next")
  assert.equal(game.pieces.some(piece => piece.id === "fed"), true)
  assert.equal(game.pieces.some(piece => piece.id === "cut-off"), false)
  assert.equal(game.pieces.find(piece => piece.id === "exempt").supplyStatus, "out")
})

test("campaign victory: Logistics adds the printed VC differential to cumulative VP", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "logistics"
  game.pieces = []
  game.vcMarkers = { RED: 9, WHITE: 10 }
  rules.action(game, "WHITE", "next")
  assert.equal(game.vp, 1)
  assert.equal(game.vpLedger[1], 1)
})

test("campaign OPS: unknown edge, special arrow, enemy entry and overstacking grant no move", () => {
  const { rules, game } = actionGame()
  game.pieces.push({ id: "red-c", name: "RED corps 2", type: "corps", side: "RED", zone_id: "zone-002" })
  game.pieces.push({ id: "red-d", name: "RED corps 3", type: "corps", side: "RED", zone_id: "zone-002" })
  rules.action(game, "RED", "ops", "action-red-10")
  rules.action(game, "RED", "activate_move", "zone-001")
  rules.action(game, "RED", "end_activation")
  const allowed = rules.view(game, "RED").actions.move
  for (const target of ["zone-003", "zone-005", "zone-036", "zone-002"])
    assert.equal(allowed.includes(`red-a|${target}`), false, target)
  const before = structuredClone(game)
  assert.throws(() => rules.action(game, "RED", "move", "red-a|zone-036"))
  assert.deepEqual(game, before)
})

test("campaign OPS: combat uses CRT, removes losses, then permits an adjacent advance", () => {
  const { rules, game } = actionGame()
  game.pieces.find(piece => piece.id === "red-b").strength = 17
  game.pieces.find(piece => piece.id === "white-a").steps = 1
  game.pieces.find(piece => piece.id === "white-a").strength = 0
  rules.action(game, "RED", "ops", "action-red-10")
  rules.action(game, "RED", "activate_combat", "zone-002")
  rules.action(game, "RED", "end_activation")
  rules.action(game, "RED", "end_movement")
  assert.ok(rules.view(game, "RED").actions.attack.includes("zone-002|zone-036"))
  rules.action(game, "RED", "attack", "zone-002|zone-036")
  assignCombatLosses(rules, game)
  assert.equal(game.pieces.some(piece => piece.id === "white-a"), false)
  assert.ok(game.combatLog.at(-1).attackerRoll >= 1)
  assert.ok(rules.view(game, "RED").actions.advance.includes("red-b|zone-036"))
  rules.action(game, "RED", "advance", "red-b|zone-036")
  assert.equal(game.pieces.find(piece => piece.id === "red-b").zone_id, "zone-036")
  assert.equal(game.control["zone-036"], "RED")
})

test("campaign OPS: surviving defender must retreat through a confirmed legal connection", () => {
  const { rules, game } = actionGame()
  game.pieces.find(piece => piece.id === "red-b").strength = 2
  game.pieces.find(piece => piece.id === "white-a").strength = 0
  game.pieces.find(piece => piece.id === "white-a").steps = 3
  rules.action(game, "RED", "ops", "action-red-10")
  rules.action(game, "RED", "activate_combat", "zone-002")
  rules.action(game, "RED", "end_activation")
  rules.action(game, "RED", "end_movement")
  rules.action(game, "RED", "attack", "zone-002|zone-036")
  assignCombatLosses(rules, game)
  assert.equal(game.pieces.find(piece => piece.id === "white-a").steps < 3, true)
  assert.equal(game.combat.pendingRetreat.side, "WHITE")
  assert.ok(rules.view(game, "WHITE").actions.retreat.every(token => token.startsWith("white-a|")))
})

test("campaign OPS: a defender with no legal retreat is eliminated and the attacker may advance", () => {
  const { rules, game } = actionGame()
  game.pieces.find(piece => piece.id === "red-b").strength = 2
  game.pieces.find(piece => piece.id === "white-a").strength = 0
  game.pieces.find(piece => piece.id === "white-a").steps = 3
  game.control["zone-056"] = "RED"
  rules.action(game, "RED", "ops", "action-red-10")
  rules.action(game, "RED", "activate_combat", "zone-002")
  rules.action(game, "RED", "end_activation")
  rules.action(game, "RED", "end_movement")
  rules.action(game, "RED", "attack", "zone-002|zone-036")
  assignCombatLosses(rules, game)
  rules.action(game, "WHITE", "eliminate_unit", "white-a")
  rules.action(game, "WHITE", "done_retreat")
  assert.equal(game.pieces.some(piece => piece.id === "white-a"), false)
  assert.equal(game.active, "RED")
  assert.ok(rules.view(game, "RED").actions.advance.includes("red-b|zone-036"))
})

test("campaign SR: a supplied corps can redeploy on friendly rail, an army cannot enter reserve", () => {
  const { rules, game } = actionGame()
  rules.action(game, "RED", "sr", "action-red-10")
  assert.equal(game.actionContext.mode, "sr")
  assert.ok(rules.view(game, "RED").actions.redeploy.includes("red-b|zone-001"))
  assert.equal(rules.view(game, "RED").actions.redeploy.includes("red-a|reserve"), false)
  rules.action(game, "RED", "redeploy", "red-b|zone-001")
  assert.equal(game.pieces.find(piece => piece.id === "red-b").zone_id, "zone-001")
})

test("campaign SR: enemy control and out-of-supply corps block redeployment", () => {
  const { rules, game } = actionGame()
  game.pieces.find(piece => piece.id === "red-b").supplied = false
  rules.action(game, "RED", "sr", "action-red-10")
  const allowed = rules.view(game, "RED").actions.redeploy
  assert.equal(allowed.some(token => token.startsWith("red-b|")), false)
  assert.equal(allowed.includes("red-a|zone-036"), false)
})

test("campaign SR: a CV3 army redeployment exhausts its alternative Army allowance", () => {
  const { rules, game } = actionGame("RED", "action-red-14")
  game.pieces.push({ id: "red-second", name: "Second Army", type: "army", side: "RED", zone_id: "zone-002", supplied: true })
  rules.action(game, "RED", "sr", "action-red-14")
  assert.ok(rules.view(game, "RED").actions.redeploy.includes("red-a|zone-002"))
  rules.action(game, "RED", "redeploy", "red-a|zone-002")
  assert.equal(rules.view(game, "RED").actions.redeploy.some(token => token.startsWith("red-second|")), false)
  assert.equal(rules.view(game, "RED").actions.redeploy.some(token => token.startsWith("red-b|")), false)
})

test("campaign RS: card value accrues to a side pool and a supplied reduced unit can be repaired in Logistics", () => {
  const { rules, game } = actionGame()
  game.pieces.find(piece => piece.id === "red-a").status = "reduced"
  rules.action(game, "RED", "rs", "action-red-10")
  assert.equal(game.replacementSteps.RED, 4)
  assert.equal(game.active, "WHITE")
  game.phase = game.state = "logistics"
  game.active = "RED"
  assert.ok(rules.view(game, "RED").actions.repair.includes("red-a"))
  rules.action(game, "RED", "repair", "red-a")
  assert.equal(game.pieces.find(piece => piece.id === "red-a").status, "full")
  assert.equal(game.replacementSteps.RED, 3)
})

test("campaign card modes: SR and RS cannot be selected in consecutive rounds", () => {
  const { rules, game } = actionGame()
  game.lastRoundMode = { RED: "sr", WHITE: null }
  game.lastRoundNumber = { RED: 1, WHITE: 0 }
  game.actionRound = 2
  const actions = rules.view(game, "RED").actions
  assert.equal(actions.sr.includes("action-red-10"), false)
  assert.equal(actions.rs.includes("action-red-10"), false)
  assert.ok(actions.ops.includes("action-red-10"))
})

test("campaign politics: six bids resolve generated political cards before the first action", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  rules.action(game, "WHITE", "next")
  for (let i = 0; i < 6; i++) {
    const actor = game.active
    rules.action(game, actor, "bid", rules.view(game, actor).actions.bid[0])
  }
  for (let i = 0; i < 100 && ["political_select", "political_choice"].includes(game.phase); i++) {
    const actor = game.active
    const actions = rules.view(game, actor).actions
    const verb = actions.select_pc?.length ? "select_pc" : actions.political_choice?.length ? "political_choice" : "skip_choice"
    rules.action(game, actor, verb, Array.isArray(actions[verb]) ? actions[verb][0] : undefined)
  }
  assert.equal(game.phase, "action")
  assert.ok(game.politics.selected.length > 0)
  assert.ok(game.politics.selected.every(card => /^political-/.test(card.id)))
  assert.ok(game.politics.resolvedEffects?.length > 0)
  assert.equal(new Set(game.politics.selected.map(card => card.id)).size, game.politics.selected.length)
  for (const card of game.politics.selected)
    assert.equal(subject("lib/politics.js").cardBox(subject("lib/cards.js").getCard(card.id)), card.box)
})

test("campaign politics: Bluff and Influence are once-per-turn bid choices outside the drawn hand", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  rules.action(game, "WHITE", "next")
  assert.ok(rules.view(game, "WHITE").actions.bid.includes("action-white-54"))
  assert.ok(rules.view(game, "WHITE").actions.bid.includes("action-white-55"))
  assert.equal(game.hands.WHITE.includes("action-white-54"), false)
  rules.action(game, "WHITE", "bid", "action-white-54")
  assert.equal(game.politics.bidValues.WHITE.RED, 1)
  rules.action(game, "RED", "bid", rules.view(game, "RED").actions.bid[0])
  assert.equal(rules.view(game, "WHITE").actions.bid.includes("action-white-54"), false)
  assert.ok(game.politicalAside.WHITE.includes("action-white-54"))
  for (let i = 2; i < 6; i++) {
    const actor = game.active
    rules.action(game, actor, "bid", rules.view(game, actor).actions.bid[0])
  }
  for (let i = 0; i < 100 && ["political_select", "political_choice"].includes(game.phase); i++) {
    const actor = game.active
    const actions = rules.view(game, actor).actions
    const verb = actions.select_pc?.length ? "select_pc" : actions.political_choice?.length ? "political_choice" : "skip_choice"
    rules.action(game, actor, verb, Array.isArray(actions[verb]) ? actions[verb][0] : undefined)
  }
  assert.ok(game.discard.WHITE.some(id => /^action-white-(?!54|55)/.test(id)))
  assert.equal(game.discard.WHITE.includes("action-white-54"), false)
  assert.equal(game.politicalDiscard.length, game.politics.selected.length)
})

test("campaign special action: printed one-space activation provides one OPS and consumes the action round", () => {
  const { rules, game } = actionGame()
  assert.ok(rules.view(game, "RED").actions.special.includes("one_space_activation"))
  rules.action(game, "RED", "special", "one_space_activation")
  assert.equal(game.actionContext.mode, "ops")
  assert.equal(game.actionContext.remainingCV, 1)
  rules.action(game, "RED", "activate_move", "zone-001")
  rules.action(game, "RED", "end_activation")
  rules.action(game, "RED", "move", "red-a|zone-002")
  rules.action(game, "RED", "end_unit")
  if (rules.view(game, "RED").actions.end_move_space) rules.action(game, "RED", "end_move_space")
  if (game.actionContext.stage === "movement") rules.action(game, "RED", "end_movement")
  rules.action(game, "RED", "done")
  assert.equal(game.active, "WHITE")
  assert.equal(game.hands.RED.includes("action-red-10"), true)
})

test("campaign Logistics: each side spends its own RS before wrap-up, WHITE first by default", () => {
  const { rules, game } = actionGame()
  game.phase = game.state = "logistics"
  game.active = "WHITE"
  game.replacementSteps = { WHITE: 1, RED: 1 }
  game.pieces.find(piece => piece.id === "white-a").status = "reduced"
  game.pieces.find(piece => piece.id === "red-a").status = "reduced"
  rules.action(game, "WHITE", "repair", "white-a")
  rules.action(game, "WHITE", "next")
  assert.equal(game.active, "RED")
  assert.equal(game.turn, 1)
  rules.action(game, "RED", "repair", "red-a")
  rules.action(game, "RED", "next")
  assert.equal(game.turn, 2)
  assert.equal(game.pieces.find(piece => piece.id === "red-a").status, "full")
})
