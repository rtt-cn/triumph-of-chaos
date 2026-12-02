"use strict"
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")

test("paper map: named supply symbols carry side authority and printed source reference", () => {
  const spaces = subject("data.js").spaces
  assert.equal(subject("data/map-authority.json").supplySources["zone-078"].side, "RED")
  const byName = name => spaces.find(space => space.name === name)
  assert.equal(byName("Moskva").supply_source, "RED")
  assert.equal(byName("Rostov").supply_source, "WHITE")
  assert.equal(byName("Saratov").supply_source, "BOTH")
  for (const name of ["Moskva", "Rostov", "Saratov"])
    assert.ok(byName(name).supply_source_ref.includes("ToCv2 Map"))
})

test("partial source transcription grants confirmed supply without inventing attrition elsewhere", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  assert.equal(game.supplyCoverage, "partial")
  assert.ok(game.supplySources.RED.includes("zone-078"))
  assert.ok(game.supplySources.WHITE.includes("zone-242"))
  game.phase = game.state = "logistics"
  game.pieces = [{ id: "unknown-line", side: "RED", camp: "RED", type: "corps", zone_id: "zone-036" }]
  rules.action(game, "WHITE", "next")
  assert.equal(game.pieces.some(piece => piece.id === "unknown-line"), true)
  assert.equal(game.pieces[0].supplyStatus, "unknown")
})

test("AC target sets: R08 offers every legal pair of supplied reduced units", () => {
  const events = subject("lib/action-events.js")
  const game = subject("rules.js").setup(14327, "Campaign")
  game.phase = "action"
  game.pieces = ["a", "b", "c"].map(id => ({ id, side: "RED", type: "corps", status: "reduced", supplied: true, zone_id: "zone-001" }))
  const pairs = events.legalDecisions(game, "action-red-08").map(decision => decision.unitIds.join(",")).sort()
  assert.deepEqual(pairs, ["a,b", "a,c", "b,c"])
})

test("PC box: special 64–66 are OTHER-only and cannot be chosen deliberately", () => {
  const politics = subject("lib/politics.js")
  const cards = subject("data.js").cardFaces.filter(card => card.category === "political")
  for (const number of [64, 65, 66]) {
    const card = cards.find(item => item.number === number)
    assert.equal(politics.cardBox(card), "OTHER")
    assert.equal(politics.canSelectPC(card), false)
  }
  assert.equal(politics.cardBox(cards.find(card => card.number === 63)), "WHITE")
})

test("political generation: a higher bid selects its printed PC before the phase resolves", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  rules.action(game, "WHITE", "next")
  game.hands.RED = ["action-red-10", "action-red-14", "action-red-15"]
  game.hands.WHITE = ["action-white-03", "action-white-01", "action-white-02"]
  const sequence = ["action-white-03", "action-red-10", "action-white-01", "action-red-14", "action-white-02", "action-red-15"]
  for (const id of sequence) rules.action(game, game.active, "bid", id)
  assert.equal(game.phase, "political_select")
  const pending = game.politics.selectionQueue[0]
  assert.equal(game.active, pending.actor)
  const choices = rules.view(game, game.active).actions.select_pc
  assert.ok(choices.length > 0)
  assert.ok(choices.every(id => subject("lib/politics.js").cardBox(subject("lib/cards.js").getCard(id)) === pending.box))
  rules.action(game, game.active, "select_pc", choices[0])
  assert.ok(game.politics.selected.some(card => card.id === choices[0] && card.method === "selected"))
})

test("PC66 cancels current boxes and replaces them with two random non-special PCs per box", () => {
  const politics = subject("lib/politics.js")
  const game = subject("rules.js").setup(14327, "Campaign")
  const catalog = subject("data.js").cardFaces.filter(card => card.category === "political")
  game.politicalDeck = catalog.filter(card => ![1, 23, 45, 66].includes(card.number)).map(card => card.id)
  game.politicalDiscard = []
  game.politics.selected = [
    { id: "political-red-01", box: "RED", method: "random" },
    { id: "political-white-45", box: "WHITE", method: "random" },
    { id: "political-white-66", box: "OTHER", method: "random" }
  ]
  politics.resolveSpecialCards(game)
  assert.deepEqual(game.politics.selected.map(card => card.box).sort(), ["OTHER", "OTHER", "RED", "RED", "WHITE", "WHITE"])
  assert.ok(game.politics.selected.every(card => ![64, 65, 66].includes(subject("lib/cards.js").getCard(card.id).number)))
  assert.equal(game.politicalDeck.includes("political-white-66"), true)
})

test("PC63 selected by a player offers a real replace-or-decline choice before effects", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "political_choice"
  game.active = "RED"
  game.politicalDeck = ["political-red-02", "political-white-46"]
  game.politicalDiscard = []
  game.politics.selected = [
    { id: "political-red-01", box: "RED", method: "random" },
    { id: "political-white-45", box: "WHITE", method: "random" },
    { id: "political-white-63", box: "WHITE", side: "RED", method: "selected" }
  ]
  game.politics.specialPrepared = true
  game.politics.pendingPreEffects = [{ kind: "replace_one_each_red_white_box", actor: "RED", sourceCardId: "political-white-63" }]
  assert.deepEqual(rules.view(game, "RED").actions.political_choice, ["replace", "decline"])
  rules.action(game, "RED", "political_choice", "replace")
  assert.ok(game.politics.selected.some(item => item.id === "political-red-02"))
  assert.equal(game.politics.selected.some(item => item.id === "political-red-01"), false)
})

test("PC64 can negate one faction's IP and shift only within influence boxes", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "political_choice"
  game.active = "WHITE"
  game.politicalDeck = []
  game.politicalDiscard = []
  game.politics.selected = [{ id: "political-white-64", box: "OTHER", method: "random" }]
  game.politics.specialPrepared = true
  game.politics.pendingPreEffects = [{ kind: "negate_faction_ip_and_shift_fcm", actor: "WHITE", sourceCardId: "political-white-64" }]
  game.politics.influence = { RED: { Belarus: 2 }, WHITE: { Belarus: 1 } }
  game.politics.fcm.Belarus = { position: "NEUTRAL", control: "NEUTRAL" }
  const token = rules.view(game, "WHITE").actions.political_choice.find(choice => choice === "Belarus|WHITE")
  assert.ok(token)
  rules.action(game, "WHITE", "political_choice", token)
  assert.equal(game.politics.fcm.Belarus.position, "WHITE_INFLUENCE")
  assert.equal(game.politics.influence.RED.Belarus, undefined)
  assert.equal(game.politics.influence.WHITE.Belarus, undefined)
})

test("PC28 pending NO ACT offers only WHITE spaces without leaders or elite units", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "political_choice"
  game.active = "RED"
  game.politics.pendingNoAct = [{ actor: "RED", target: "WHITE", exclude: ["leader", "elite"], sourceCardId: "political-green-28" }]
  game.control["zone-036"] = game.control["zone-056"] = "WHITE"
  game.pieces = [
    { id: "regular", side: "WHITE", type: "corps", zone_id: "zone-036" },
    { id: "elite", side: "WHITE", type: "corps", elite: true, zone_id: "zone-056" }
  ]
  assert.deepEqual(rules.view(game, "RED").actions.political_choice, ["zone-036"])
  assert.deepEqual(subject("lib/political-choices.js").legal(game).political_choice, ["zone-036"])
  rules.action(game, "RED", "political_choice", "zone-036")
  assert.equal(game.noAct["zone-036"], true)
  assert.equal(game.politics.pendingNoAct.length, 0)
})

test("combat integration: out-of-supply attacker takes the printed two-column penalty", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "action"
  game.active = "RED"
  game.hands.RED = ["action-red-10"]
  game.pieces = [
    { id: "attacker", side: "RED", type: "army", zone_id: "zone-002", strength: 9, steps: 2, supplied: false, supplyStatus: "out" },
    { id: "defender", side: "WHITE", type: "army", zone_id: "zone-036", strength: 0, steps: 3, supplied: true }
  ]
  game.control["zone-002"] = "RED"
  game.control["zone-036"] = "WHITE"
  rules.action(game, "RED", "ops", "action-red-10")
  rules.action(game, "RED", "activate_combat", "zone-002")
  rules.action(game, "RED", "end_activation")
  rules.action(game, "RED", "end_movement")
  rules.action(game, "RED", "attack", "zone-002|zone-036")
  assert.equal(game.combatLog[0].attackerShift, -2)
  assert.equal(game.combatLog[0].attackerColumn, 5)
})

test("optional White Tide changes a qualifying WHITE cavalry attack in RTT combat", () => {
  const rules = subject("rules.js")
  const make = enabled => {
    const game = rules.setup(14327, "Campaign", { white_tide: enabled })
    game.phase = game.state = "action"
    game.turn = 3
    game.active = "WHITE"
    game.whiteTideQualified = true
    game.events = { wrangelArrived: true }
    game.vcMarkers = { RED: 9, WHITE: 11 }
    game.hands.WHITE = ["action-white-03"]
    game.pieces = [
      { id: "cavalry", side: "WHITE", type: "army", zone_id: "zone-036", strength: 4, steps: 2, cavalry: true, cavalryLeader: true, supplySource: "zone-304", supplied: true },
      { id: "target", side: "RED", type: "army", zone_id: "zone-002", strength: 0, steps: 3, supplied: true }
    ]
    game.control["zone-036"] = "WHITE"
    game.control["zone-002"] = "RED"
    rules.action(game, "WHITE", "ops", "action-white-03")
    rules.action(game, "WHITE", "activate_combat", "zone-036")
    rules.action(game, "WHITE", "end_activation")
    rules.action(game, "WHITE", "end_movement")
    rules.action(game, "WHITE", "attack", "zone-036|zone-002")
    return game.combatLog[0]
  }
  assert.equal(make(true).attackerShift, make(false).attackerShift)
  assert.equal(make(true).attackerDRM, make(false).attackerDRM + 1)
})

test("combat CM differential uses the printed DRM table rather than a column shift", () => {
  const combat = subject("lib/combat.js")
  assert.deepEqual(combat.drmsFromCM(1, 0), { attacker: 1, defender: 0 })
  assert.deepEqual(combat.drmsFromCM(0, 3), { attacker: -1, defender: 1 })
})

test("White Tide switches off after Wrangel loss or WHITE falls behind in VCs", () => {
  const combat = subject("lib/combat.js")
  const base = { options: { white_tide: true }, turn: 3, whiteTideQualified: true,
    events: { wrangelArrived: true }, vcMarkers: { RED: 9, WHITE: 11 } }
  const attackers = [{ cavalry: true, cavalryLeader: true, supplySource: "zone-242" }]
  assert.equal(combat.whiteTideQualifies(base, attackers), true)
  assert.equal(combat.whiteTideQualifies({ ...base, events: { wrangelEliminated: true } }, attackers), false)
  assert.equal(combat.whiteTideQualifies({ ...base, vcMarkers: { RED: 12, WHITE: 10 } }, attackers), false)
})

test("Logistics repair obeys available RC capacity for the side", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "logistics"
  game.active = "RED"
  game.resources.RED = 1
  game.replacementSteps = { RED: 2, WHITE: 0 }
  game.pieces = ["a", "b"].map(id => ({ id, side: "RED", type: "corps", status: "reduced", supplied: true, zone_id: "zone-001" }))
  rules.action(game, "RED", "repair", "a")
  assert.equal(rules.view(game, "RED").actions.repair, undefined)
  assert.equal(game.replacementSteps.RED, 1)
})

test("automatic victory is checked in Logistics before the next turn", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "logistics"
  game.pieces = []
  game.earlyVictoryContext = { side: "WHITE", controlsAllWhiteHome: true, enemyHomeVCs: 5, die: 5 }
  rules.action(game, "WHITE", "next")
  assert.equal(game.result, "WHITE")
  assert.equal(game.turn, 1)
})
