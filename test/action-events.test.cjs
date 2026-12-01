"use strict"
const test = require("node:test")
const { assert, subject, fixture, read } = require("./support/contract.cjs")

// These source-derived expectations are never loaded by the game. Follow
// PoG's card-specific can-play / play pattern and assert the resulting state.
const contracts = read("test/fixtures/action-event-contracts.txt").split(/\r?\n/)
  .filter(line => line && !line.startsWith("#"))
  .map(line => {
    const fields = line.split("|")
    assert.equal(fields.length, 7, line)
    const [code, kind, target, branch, die, quantity, meaning] = fields
    return { code, id: `action-${code[0] === "R" ? "red" : "white"}-${code.slice(1)}`,
      kind, target, branch: branch.trim() || undefined, die: Number(die), quantity: Number(quantity), meaning }
  })
assert.equal(contracts.length, 110)
assert.equal(new Set(contracts.map(item => item.id)).size, 110)
for (const side of ["R", "W"])
  assert.deepEqual(contracts.filter(item => item.code[0] === side).map(item => Number(item.code.slice(1))).sort((a, b) => a - b),
    Array.from({ length: 55 }, (_, index) => index + 1))

function state() {
  const game = fixture("base-state.json")
  game.turn = 12
  game.phase = "action"
  game.actionRound = 2
  game.options = { leader_cards: false }
  game.politics.fcm = Object.fromEntries([
    "Ukraine", "Poland", "Finland", "Estonia", "Latvia", "Lithuania", "West Ukraine",
    "Astrakhan", "Transcaucasia", "Britain", "France", "USA", "Central Powers",
    "Czech Legion", "Socialist Revolutionaries", "Turkistan", "Makhno"
  ].map(name => [name, { position: 0, control: "NEUTRAL" }]))
  game.politics.fcm.Britain.control = "WHITE"
  game.politics.fcm.Estonia.control = "WHITE"
  game.politics.fcm.Turkistan.control = "RED"
  game.politics.fcm.Ukraine.control = "RED"
  game.politics.pit = Object.fromEntries([
    "Socialist Revolutionaries", "Ukraine", "Poland", "Japan"
  ].map(name => [name, { value: 3 }]))
  game.politics.influence = { RED: {}, WHITE: {} }
  game.politics.turnRestrictions = {}
  game.reinforcementTrack = { RED: 0, WHITE: 0 }
  game.replacementSteps = { RED: 0, WHITE: 0 }
  game.action = { activations: 0, combatModifier: 0 }
  game.inFighting = { RED: { active: false }, WHITE: { active: false } }
  game.events = {}
  game.specialAssets = { RED: [], WHITE: [] }
  game.vcMarkers = { RED: 9, WHITE: 10 }
  game.control[zoneByName("Omsk")] = "WHITE"
  game.control[zoneByName("Astrakhan")] = "WHITE"
  game.hands.RED = ["action-red-01", "action-red-02", "action-red-03"]
  game.hands.WHITE = ["action-white-01", "action-white-02", "action-white-03"]
  return game
}
function getEvent(id) { return subject("lib/action-events.js", "getActionEvent")(id) }
function play(id, game = state(), decision = {}) {
  const event = getEvent(id)
  assert.equal(typeof event.apply, "function", id)
  event.apply(game, decision)
  return game
}
function hasPiece(game, name) { return game.pieces.some(piece => piece.name === name) }
function zoneByName(name) {
  const matches = subject("data.js").spaces.filter(space => space.name === name)
  assert.equal(matches.length, 1, `Expected one map zone named ${name}`)
  return matches[0].id
}

const prerequisiteEvents = {
  R18: ["R07"], R20: ["R03"], R22: ["R13"], R24: ["R01"], R25: ["R09"], R44: ["R02"],
  W21: ["W01"], W22: ["W02"], W27: ["W07"], W28: ["W08"], W29: ["W07"],
  W31: ["W01"], W34: ["W24"], W37: ["W27"], W38: ["W28"], W45: ["W43"]
}
function prepareContract(contract) {
  const game = state()
  const side = contract.code[0] === "R" ? "RED" : "WHITE"
  const enemy = side === "RED" ? "WHITE" : "RED"
  game.playedCards = { RED: {}, WHITE: {} }
  for (const code of prerequisiteEvents[contract.code] || [])
    game.playedCards[code[0] === "R" ? "RED" : "WHITE"][`action-${code[0] === "R" ? "red" : "white"}-${code.slice(1)}`] = "event"
  game.events.actionBranches = { "action-red-01": "political", "action-red-03": "political" }
  game.politics.fcm.USA.control = "WHITE"
  game.politics.fcm.Finland.control = "WHITE"
  game.politics.polandOutsideVCs = ["zone-aaa", "zone-bbb"]
  game.events.assetMultiplierBases = { RED: 1, WHITE: 1 }
  if (contract.code === "R37") game.control[zoneByName("Omsk")] = "RED"
  game.inFighting.WHITE.active = contract.kind === "end_in_fighting"
  game.pieces.push(
    { id: "target-army", name: "Siberian Army", type: "army", side: enemy, faction: "Siberian", zone_id: "zone-002", steps: 2 },
    { id: "reduced-1", name: "Repair Target 1", side, zone_id: "zone-001", status: "reduced", supplied: true },
    { id: "reduced-2", name: "Repair Target 2", side, zone_id: "zone-001", status: "reduced", supplied: true },
    { id: "vdg", name: "VDG Army 1", side: "WHITE", faction: "VDG", zone_id: "zone-002" },
    { id: "makhno", name: "Makhno Army", side: "GREEN", faction: "Makhno", zone_id: "zone-002" },
    ...[1, 2, 3].map(index => ({ id: `fe-${index}`, name: `Far East WHITE ${index}`, side: "WHITE", zone_id: "Far East" }))
  )
  game.specialAssets.RED = [{ id: "red-damaged", status: "damaged", area: "Baltic" }]
  game.specialAssets.WHITE = [{ id: "white-damaged", status: "damaged", area: "Baltic" }]
  game.ports = [{ id: "port-1", control: "WHITE", area: "Baltic" }]
  return game
}
function countPieces(game, predicate) { return game.pieces.filter(predicate).length }
function assertPrimaryEffect(contract, before, game) {
  const { kind, target, quantity, code } = contract
  const side = code[0] === "R" ? "RED" : "WHITE"
  const delta = (after, prior) => after - prior
  switch (kind) {
    case "place_unit":
    case "place_insurrection":
      assert.ok(delta(countPieces(game, piece => piece.name?.startsWith(target)),
        countPieces(before, piece => piece.name?.startsWith(target))) >= quantity, code)
      break
    case "place_green":
      assert.ok(delta(countPieces(game, piece => piece.faction === "Green"), countPieces(before, piece => piece.faction === "Green")) >= quantity, code)
      break
    case "place_partisan":
      assert.ok(delta(countPieces(game, piece => piece.type === "partisan" && piece.side === side),
        countPieces(before, piece => piece.type === "partisan" && piece.side === side)) >= quantity, code)
      break
    case "shift_fcm":
      assert.equal(delta(game.politics.fcm[target].position, before.politics.fcm[target].position), quantity, code)
      break
    case "shift_pit":
      assert.equal(delta(game.politics.pit[target].value, before.politics.pit[target].value), quantity, code)
      break
    case "shift_reinforcement_track":
      assert.equal(delta(game.reinforcementTrack[target], before.reinforcementTrack[target]), quantity, code)
      break
    case "repair_unit":
      assert.ok(delta(countPieces(game, piece => piece.status === "full" && /^Repair Target/.test(piece.name)),
        countPieces(before, piece => piece.status === "full" && /^Repair Target/.test(piece.name))) >= quantity, code)
      break
    case "repair_special_asset":
      assert.ok(delta(game.specialAssets[side].filter(asset => asset.status === "full").length,
        before.specialAssets[side].filter(asset => asset.status === "full").length) >= quantity, code)
      break
    case "grant_activation":
      assert.ok(delta(game.action.activations, before.action.activations) >= quantity, code)
      break
    case "switch_side":
      assert.ok(!game.pieces.some(piece => piece.id === "target-army"), code)
      assert.ok(game.pieces.some(piece => /Switch Side Army/.test(piece.name)), code)
      break
    case "force_attack": assert.ok(game.action.forcedAttacks?.length >= quantity, code); break
    case "restrict_activation": assert.ok(game.politics.turnRestrictions.noFactionActivation, code); break
    case "start_in_fighting": assert.equal(game.inFighting[target].startsTurn, game.turn + 1, code); break
    case "end_in_fighting": assert.equal(game.inFighting[target].active, false, code); break
    case "permit_fcm_control": assert.equal(game.politics.fcm[target].eligibleControl, side, code); break
    case "permit_activation": assert.equal(game.events.westernAlliesActivatable, true, code); break
    case "change_control":
      assert.equal(game.pieces.find(piece => piece.id === (code === "R25" ? "vdg" : "makhno")).side,
        code === "R25" ? "GREEN" : "WHITE", code)
      break
    case "discard_random":
      assert.equal(game.hands[target.split(" ")[0]].length, before.hands[target.split(" ")[0]].length - 1, code)
      break
    case "enter_war": assert.equal(game.events.japanAtWar, true, code); break
    case "gain_special_asset":
      assert.ok(delta(game.specialAssets[side].length, before.specialAssets[side].length) >= quantity, code)
      break
    case "resource_bonus": assert.ok(game.events.additionalAlliedRsPerPhase >= quantity, code); break
    case "open_border": assert.equal(game.events.finlandRussiaBorderOpen, true, code); break
    case "open_region": assert.equal(game.events.southeastOpenFor?.[side], true, code); break
    case "modify_leader_rating": assert.equal(game.turnRestrictions?.leaderRatingModifier?.[target], quantity, code); break
    case "block_replacements": assert.equal(game.politics.turnRestrictions.noReplacementsFor, target, code); break
    case "flip_green":
      assert.ok(delta(countPieces(game, piece => piece.side === "GREEN" && /^Far East WHITE/.test(piece.name)),
        countPieces(before, piece => piece.side === "GREEN" && /^Far East WHITE/.test(piece.name))) >= quantity, code)
      break
    case "damage_unit": assert.ok(game.pieces.find(piece => piece.id === "target-army").steps < 2, code); break
    case "gain_ip": assert.ok(Object.values(game.politics.influence.RED).some(ip => ip >= quantity), code); break
    case "trigger_peace": assert.equal(game.events.polishPeaceRollEachLogistics, true, code); break
    default: throw new Error(`Uncovered action effect family ${kind}: ${code}`)
  }
}

for (const contract of contracts) {
  test(`${contract.code}: ${contract.meaning}`, () => {
    const card = subject("lib/cards.js", "getCard")(contract.id)
    assert.ok(card && card.source_ref && card.value_review_status === "verified_visual", contract.id)
    const event = getEvent(contract.id)
    assert.equal(typeof event.canPlay, "function", contract.id)
    assert.equal(typeof event.apply, "function", contract.id)
    const game = prepareContract(contract)
    if (contract.kind === "political_bid") {
      assert.equal(event.canPlay(game, { mode: "event" }), false, contract.id)
      game.phase = "politics"
      assert.equal(typeof event.politicalValue, "function", contract.id)
      assert.equal(event.politicalValue(game, { rolls: [contract.die] }), contract.quantity, contract.id)
      return
    }
    const before = structuredClone(game)
    const decision = { branch: contract.branch, rolls: [contract.die],
      targetSpace: "zone-002", targetUnit: "target-army", sourceSpace: "zone-001",
      targetSpaces: ["zone-002"], unitIds: ["reduced-1", "reduced-2"], assetIds: [`${contract.code[0] === "R" ? "red" : "white"}-damaged`],
      region: "Central", randomIndex: 0,
      rollsByFaction: Object.fromEntries(subject("lib/factions.js").FACTIONS.filter(item => item.category === "republic").map(item => [item.id, 1])) }
    event.apply(game, decision)
    assertPrimaryEffect(contract, before, game)
  })
}

test("R1–R3: OR branch places only the selected People's Armies and blocks the next named event", () => {
  for (const [id, units, blocked] of [
    ["action-red-01", ["People's Army 1", "People's Army 2"], "action-red-24"],
    ["action-red-02", ["People's Army 3", "People's Army 4"], "action-red-44"],
    ["action-red-03", ["People's Army 5", "People's Army 6"], "action-red-20"]
  ]) {
    const game = play(id, state(), { branch: "armies" })
    for (const unit of units) assert.ok(hasPiece(game, unit), `${id}: ${unit}`)
    assert.equal(game.events.blockedNextActionEvent.RED, blocked)
    assert.equal(game.politics.fcm.Ukraine.position, 0, "OR political branch did not also fire")
  }
})

test("R2: FAQ die table replaces printed ranges, including the boundary rolls", () => {
  for (const [die, faction, delta] of [[1, "Poland", -1], [2, null, 0], [4, null, 0], [5, "Ukraine", 1], [6, "Ukraine", 1]]) {
    const game = play("action-red-02", state(), { branch: "political", rolls: [die] })
    assert.equal(game.politics.fcm.Poland.position, faction === "Poland" ? delta : 0)
    assert.equal(game.politics.fcm.Ukraine.position, faction === "Ukraine" ? delta : 0)
    assert.ok(!hasPiece(game, "People's Army 3"))
  }
})

test("R4/R29/W15/W40: Switch Side respects protected factions and elite/VC modifiers", () => {
  for (const id of ["action-red-04", "action-red-29", "action-white-15", "action-white-40"]) {
    const event = getEvent(id)
    for (const faction of ["Britain", "Poland", "Finland", "Makhno", "Green", "CHEKA"])
      assert.equal(event.canPlay(state(), { target: { faction, adjacent: true } }), false, `${id} ${faction}`)
    const game = state()
    game.pieces.push({ id: "target-army", name: "Siberian Army", faction: "Siberian", side: "WHITE", zone_id: "zone-002", type: "army" })
    event.apply(game, { targetUnit: "target-army", sourceSpace: "zone-001", rolls: [1] })
    assert.ok(!game.pieces.some(piece => piece.id === "target-army"), `${id} should remove target army`)
    assert.ok(game.pieces.some(piece => /Switch Side Army/.test(piece.name)), `${id} replacement army`)
  }
})

test("R10/R11: FAQ shifts RED reinforcement track, never WHITE", () => {
  for (const id of ["action-red-10", "action-red-11"]) {
    const game = play(id, state(), { rolls: [6] })
    assert.equal(game.reinforcementTrack.RED, 1)
    assert.equal(game.reinforcementTrack.WHITE, 0)
  }
})

test("R31–R33 and W32–W33: offensive activations, modifier and RS cost are distinct", () => {
  for (const [id, activations, modifier, cost, repairs] of [
    ["action-red-31", 4, 1, 0, 1], ["action-red-32", 5, 1, 1, 1],
    ["action-red-33", 5, 2, 2, 2], ["action-white-32", 5, 1, 1, 1],
    ["action-white-33", 5, 2, 2, 2]
  ]) {
    const game = play(id)
    assert.equal(game.action.activations, activations, id)
    assert.equal(game.action.combatModifier, modifier, id)
    assert.equal(game.action.rsCostAtPhaseEnd || 0, cost, id)
    assert.equal(game.action.repairsAfterCombat, repairs, id)
    assert.equal(game.action.repairEligibility, "attacked_this_round", "FAQ offensive repair limit")
  }
})

test("R34/R38/R40: no-activation restriction uses FAQ WHITE attempt and RED release", () => {
  for (const id of ["action-red-34", "action-red-38", "action-red-40"]) {
    const game = play(id)
    const rule = game.politics.turnRestrictions.noFactionActivation
    assert.ok(rule, id)
    assert.equal(rule.whiteAttemptSuccessMaxDie, 2)
    assert.equal(rule.spendsActivationOnFailure, true)
    assert.equal(rule.releasedByRedAttackOrHomeEntry, true)
  }
})

test("R39: title says RED, printed event attempts to end WHITE in-fighting", () => {
  const game = state()
  game.inFighting.RED.active = true
  game.inFighting.WHITE.active = true
  play("action-red-39", game, { rolls: [1] })
  assert.equal(game.inFighting.WHITE.active, false)
  assert.equal(game.inFighting.RED.active, true)
})

test("R45/W47: leader crisis changes the opposing side's rating for the current turn", () => {
  const red = play("action-red-45")
  assert.equal(red.turnRestrictions?.leaderRatingModifier?.WHITE, -1)
  assert.equal(red.action.activations, 1)
  const white = play("action-white-47", state(), { rolls: [3] })
  assert.equal(white.turnRestrictions?.leaderRatingModifier?.RED, -1)
})

test("R54/R55/W54/W55: cards are Political Phase only, including Influence's die table", () => {
  for (const side of ["red", "white"]) {
    const bluff = getEvent(`action-${side}-54`)
    const influence = getEvent(`action-${side}-55`)
    assert.equal(bluff.canPlay(state(), { mode: "event" }), false)
    assert.equal(influence.canPlay(state(), { mode: "event" }), false)
    for (const [die, value] of [[1, 1], [3, 1], [4, 2], [5, 2], [6, 3]]) {
      const game = state(); game.phase = "politics"; game.vcMarkers = { RED: 10, WHITE: 10 }
      game.resources = { RED: 7, WHITE: 7 }
      assert.equal(influence.politicalValue(game, { rolls: [die] }), value,
        `${side} die ${die} before DRMs`)
    }
  }
})

test("W1: FAQ removes two printed shifts and grants conditional Allied RS each turn", () => {
  const game = state()
  game.politics.fcm.Britain.control = "WHITE"
  game.politics.fcm.USA.control = "WHITE"
  play("action-white-01", game)
  assert.ok(hasPiece(game, "Siberian Army 3"))
  assert.equal(game.politics.pit["Socialist Revolutionaries"].value, 3)
  assert.equal(game.events.whiteAlliedRsPerTurn, 2)
  assert.equal(game.events.redFarEastRecruitmentShift || 0, 0)
})

test("W4: locking Czech Legion FCM is irreversible, including against W1", () => {
  const game = state()
  play("action-white-04", game, { branch: "czech" })
  assert.equal(game.politics.fcm["Czech Legion"].control, "WHITE")
  assert.equal(game.politics.fcm["Czech Legion"].locked, true)
  play("action-white-01", game, { rolls: [1] })
  assert.equal(game.politics.fcm["Czech Legion"].control, "WHITE")
})

test("W6: FAQ deletes +1 DRM from W2, even if W2 was played", () => {
  const game = state()
  game.playedCards = { WHITE: { "action-white-02": "event" }, RED: {} }
  play("action-white-06", game, { rolls: [1] })
  assert.equal(game.politics.pit["Socialist Revolutionaries"].value, 2)
})

test("W7: VDG prerequisite accepts WHITE influence or neutral Central Powers", () => {
  const event = getEvent("action-white-07")
  for (const position of ["WHITE_INFLUENCE", "NEUTRAL"]) {
    const game = state()
    game.politics.fcm["Central Powers"].position = position
    assert.equal(event.canPlay(game, { branch: "vdg" }), true, position)
  }
})

test("W11: southern-city tiers add Wrangel, army and three RS cumulatively", () => {
  for (const [controlled, army, rs] of [
    [["Astrakhan"], false, 0], [["Astrakhan", "Tsaritsyn"], true, 0],
    [["Astrakhan", "Tsaritsyn", "Transcaucasia"], true, 3]
  ]) {
    const game = state()
    for (const name of controlled) {
      if (name === "Transcaucasia") game.politics.fcm.Transcaucasia.control = "WHITE"
      else game.control[zoneByName(name)] = "WHITE"
    }
    play("action-white-11", game)
    assert.ok(hasPiece(game, "Wrangel"))
    assert.equal(hasPiece(game, "VOL Army 4"), army)
    assert.equal(game.replacementSteps.WHITE, rs)
  }
})

test("W24: FAQ removes W4 gate and permits Finland control when Kolchak absent", () => {
  const game = state()
  game.playedCards = { RED: {}, WHITE: {} }
  assert.equal(getEvent("action-white-24").canPlay(game), true)
  play("action-white-24", game)
  assert.ok(hasPiece(game, "Finnish Army 3"))
  assert.equal(game.events.permitFinlandWhiteControl, true)
  game.playedCards.RED["action-red-34"] = "event"
  assert.equal(getEvent("action-white-24").canPlay(game), false)
})

test("W25/W26: FAQ forced-attack exception belongs to the card that forces attack", () => {
  const w25 = getEvent("action-white-25")
  const w26 = getEvent("action-white-26")
  const game = state()
  w25.apply(game, { rolls: [1] })
  assert.equal(game.action.forcedAttacks?.length || 0, 0)
  assert.equal(game.pieces.filter(piece => piece.type === "partisan" && piece.side === "WHITE").length, 3)
  assert.equal(w26.canPlay(game, { target: { faction: "Czech Legion", controlled: false } }), false)
  assert.equal(w26.canPlay(game, { target: { faction: "Socialist Revolutionaries", controlled: false } }), false)
})

test("W29: VDG reinforcement contains corps 1 and 2, with no nonexistent elite counter", () => {
  const game = state()
  game.playedCards = { WHITE: { "action-white-07": "event" }, RED: {} }
  play("action-white-29", game, { rolls: [1] })
  for (const name of ["VDG Army 1", "VDG Army 2", "von der Goltz", "VDG corps 1", "VDG corps 2"])
    assert.ok(hasPiece(game, name), name)
  assert.ok(!game.pieces.some(piece => /VDG.*Elite/i.test(piece.name)))
})

test("W38: FAQ's revised gate uses Britain plus either Astrakhan or Transcaucasia and VC lead", () => {
  const event = getEvent("action-white-38")
  const game = state()
  game.playedCards = { WHITE: { "action-white-28": "event" }, RED: {} }
  game.politics.fcm.Britain.control = "WHITE"
  game.control[zoneByName("Astrakhan")] = "WHITE"
  game.vcMarkers.WHITE = 11
  game.vcMarkers.RED = 9
  assert.equal(event.canPlay(game), true)
  game.playedCards.RED["action-red-38"] = "event"
  assert.equal(event.canPlay(game), false)
})

test("W45: FAQ removes the Polish Levy roll while preserving Haller reinforcement", () => {
  const game = state()
  game.playedCards = { WHITE: { "action-white-43": "event" }, RED: {} }
  play("action-white-45", game)
  assert.ok(hasPiece(game, "Haller Army 1"))
  assert.equal(game.events.polishLevyRoll, undefined)
})

test("W46: peace roll begins only after two Polish outside victory cities", () => {
  const event = getEvent("action-white-46")
  const game = state()
  game.politics.polandOutsideVCs = ["zone-a"]
  assert.equal(event.canPlay(game), false)
  game.politics.polandOutsideVCs.push("zone-b")
  assert.equal(event.canPlay(game), true)
  event.apply(game)
  assert.equal(game.events.polishPeaceRollEachLogistics, true)
})

test("W53: repair capacity is half controlled ports rounded up and geographically bound", () => {
  const game = state()
  game.ports = [
    { id: "p1", area: "Baltic", control: "WHITE" },
    { id: "p2", area: "Baltic", control: "WHITE" },
    { id: "p3", area: "Black Sea", control: "WHITE" }
  ]
  game.specialAssets.WHITE = [
    { id: "asset-1", area: "Baltic", status: "damaged" },
    { id: "asset-2", area: "Black Sea", status: "damaged" }
  ]
  play("action-white-53", game, { assetIds: ["asset-1", "asset-2"] })
  assert.equal(game.specialAssets.WHITE.filter(asset => asset.status === "full").length, 2)
})

test("FAQ: Green, insurrection, inaction and Makhno events are blocked in the last two rounds", () => {
  for (const id of ["action-red-06", "action-red-23", "action-red-40", "action-red-41",
    "action-white-13", "action-white-20", "action-white-23", "action-white-41", "action-white-48"]) {
    const game = state()
    game.turn = 4
    game.actionRound = 6
    assert.equal(getEvent(id).canPlay(game), false, id)
  }
})

test("R8/W12: immediate repair requires full supply and does not rebuild dead units", () => {
  for (const id of ["action-red-08", "action-white-12"]) {
    const game = state()
    game.pieces = [
      { id: "a", name: "A", status: "reduced", supplied: true },
      { id: "b", name: "B", status: "reduced", supplied: true },
      { id: "c", name: "C", status: "reduced", supplied: false },
      { id: "d", name: "D", status: "dead", supplied: true }
    ]
    play(id, game, { unitIds: ["a", "b"] })
    assert.equal(game.pieces.find(piece => piece.id === "a").status, "full")
    assert.equal(game.pieces.find(piece => piece.id === "b").status, "full")
    assert.equal(game.pieces.find(piece => piece.id === "c").status, "reduced")
    assert.equal(game.pieces.find(piece => piece.id === "d").status, "dead")
    const invalid = state()
    invalid.pieces = [{ id: "c", name: "C", status: "reduced", supplied: false }]
    assert.equal(getEvent(id).canPlay(invalid, { unitIds: ["c"] }), false)
  }
})

test("R9: Central Powers withdrawal is scheduled for turn end, while PIT moves now", () => {
  const game = play("action-red-09", state(), { rolls: [1] })
  assert.equal(game.politics.pit["Socialist Revolutionaries"].value, 4)
  assert.equal(game.events.cpWithdrawalAtTurnEnd, true)
  assert.notEqual(game.events.cpWithdrawn, true)
})

test("R19/R30/W26: forced attack preserves one step per attacking space", () => {
  for (const id of ["action-red-19", "action-red-30", "action-white-26"]) {
    const game = state()
    game.pieces.push({ id: "force", name: "Target Army", type: "army", steps: 2, zone_id: "zone-002" })
    play(id, game, { rolls: [1], targetSpaces: ["zone-002"] })
    assert.equal(game.action.forcedAttacks?.[0]?.minimumRemainingSteps, 1, id)
    assert.equal(game.action.forcedAttacks?.[0]?.zone_id, "zone-002", id)
  }
})

test("R21: Republic Army count responds to RED controlled republics and Ukraine bonus", () => {
  const game = state()
  game.politics.fcm.Turkistan.control = "NEUTRAL"
  game.politics.fcm.Belarus = { control: "RED" }
  game.politics.fcm.Ukraine.control = "RED"
  play("action-red-21", game)
  assert.equal(game.pieces.filter(piece => /^Republic Army/.test(piece.name)).length, 3)
})

test("R37/W30: Special Assets are capped at nine after multiplying the die result", () => {
  for (const [id, side] of [["action-red-37", "RED"], ["action-white-30", "WHITE"]]) {
    const game = state()
    if (side === "RED")
      for (const name of ["Omsk", "Perm", "Ekaterinburg", "Rostov", "Novorossiysk"])
        game.control[zoneByName(name)] = "RED"
    else {
      for (const faction of ["Britain", "France", "USA"]) game.politics.fcm[faction].control = "WHITE"
      game.ports = Array.from({ length: 9 }, (_, index) => ({ id: `port-${index + 1}`, control: "WHITE", area: "Black Sea" }))
    }
    play(id, game, { rolls: [6] })
    assert.equal(game.specialAssets[side].length, 9, id)
  }
})

test("R43: each republic rolls independently for RED influence", () => {
  const game = state()
  const republics = subject("lib/factions.js").FACTIONS.filter(faction => faction.category === "republic")
  const rollsByFaction = Object.fromEntries(republics.map(faction => [faction.id, 6]))
  rollsByFaction.Belarus = 1
  play("action-red-43", game, { rollsByFaction })
  assert.equal(game.politics.influence.RED.Belarus, 2)
  assert.equal(game.politics.influence.RED.Turkistan || 0, 0)
})

test("R51/R52: disease or mutiny removes steps from targeted enemy units", () => {
  for (const id of ["action-red-51", "action-red-52"]) {
    const game = state()
    game.pieces = [
      { id: "w1", name: "WHITE Army 1", side: "WHITE", zone_id: "zone-002", steps: 2 },
      { id: "w2", name: "WHITE Army 2", side: "WHITE", zone_id: "zone-002", steps: 2 }
    ]
    play(id, game, { rolls: [1], targetSpace: "zone-002" })
    assert.ok(game.pieces.some(piece => piece.steps < 2), id)
    assert.ok(game.pieces.every(piece => piece.steps >= 0), id)
  }
})

test("W31/R34: RED diplomatic card nullifies only W31's additional Allied RS", () => {
  const game = state()
  game.politics.fcm.Britain.control = "WHITE"
  game.politics.fcm.USA.control = "WHITE"
  play("action-white-01", game, { rolls: [6] })
  play("action-white-31", game)
  assert.equal(game.events.additionalAlliedRsPerPhase, 2)
  play("action-red-34", game)
  assert.equal(game.events.additionalAlliedRsPerPhase, 0)
  assert.equal(game.events.whiteAlliedRsPerTurn, 2, "R34 does not cancel W1's separate FAQ bonus")
})

test("Buntarstvo dice map to named insurrection armies and printed locations", () => {
  for (const [id, die, name, location] of [
    ["action-white-20", 1, "Izhevsk Army", "635"],
    ["action-white-23", 1, "Prometheus 1", "705"],
    ["action-white-48", 1, "Kronstadt Army 1", "123"],
    ["action-white-51", 1, "Ungern Army", "906"],
    ["action-white-52", 1, "Antonov Army 1", "520"]
  ]) {
    const game = play(id, state(), { rolls: [die], targetSpace: location })
    assert.ok(game.pieces.some(piece => piece.name === name &&
      (piece.printed_number === location || piece.zone_id === location)), `${id}: ${name} at ${location}`)
  }
})

test("Buntarstvo alternate rolls place only the armies printed for that die", () => {
  const w20 = play("action-white-20", state(), { rolls: [3] })
  assert.ok(hasPiece(w20, "Izhevsk Army") && hasPiece(w20, "Karelian Army"))
  const w20none = play("action-white-20", state(), { rolls: [6] })
  assert.equal(w20none.pieces.some(piece => ["Izhevsk Army", "Karelian Army"].includes(piece.name)), false)
  const w48 = play("action-white-48", state(), { rolls: [4] })
  assert.equal(hasPiece(w48, "Kronstadt Army 1"), false)
  assert.equal(hasPiece(w48, "Kronstadt Army 2"), true)
  const w52 = play("action-white-52", state(), { rolls: [6] })
  for (const name of ["Antonov Army 1", "Antonov Army 2", "Tokmakov"]) assert.ok(hasPiece(w52, name))
})

test("R24's political branch shifts faction and involvement without placing Ukraine armies", () => {
  const game = play("action-red-24", state(), { branch: "political" })
  assert.equal(game.politics.fcm.Ukraine.position, -1)
  assert.equal(game.politics.fcm.Poland.position, 1)
  assert.equal(game.politics.pit.Ukraine.value, 4)
  assert.equal(game.pieces.some(piece => /^RED Ukraine Army/.test(piece.name)), false)
})

test("R6/W13: Green placement creates neutral units in legal unoccupied spaces", () => {
  for (const id of ["action-red-06", "action-white-13"]) {
    const game = state()
    play(id, game, { region: "Central", rolls: [1] })
    assert.equal(game.pieces.filter(piece => piece.faction === "Green").length, 4, id)
    assert.ok(game.pieces.filter(piece => piece.faction === "Green")
      .every(piece => piece.zone_id && !subject("data.js").spaces.find(space => space.id === piece.zone_id)?.vc))
  }
})

test("R14/W25: Far East recruitment roll places own partisans, never opponent's on die 1", () => {
  for (const [id, side] of [["action-red-14", "RED"], ["action-white-25", "WHITE"]]) {
    const game = play(id, state(), { rolls: [1], branch: "partisans" })
    assert.equal(game.pieces.filter(piece => piece.type === "partisan" && piece.side === side).length, 3)
    assert.equal(game.pieces.filter(piece => piece.type === "partisan" && piece.side !== side).length, 0)
  }
})

test("R12/W14: opposing in-fighting starts next turn, not immediately", () => {
  for (const [id, side] of [["action-red-12", "WHITE"], ["action-white-14", "RED"]]) {
    const game = play(id)
    assert.equal(game.inFighting[side].active, false)
    assert.equal(game.inFighting[side].startsTurn, game.turn + 1)
  }
})

test("R15/W10: political FCM permissions affect three named republics and chosen side", () => {
  for (const [id, side] of [["action-red-15", "RED"], ["action-white-10", "WHITE"]]) {
    const game = play(id)
    for (const faction of ["West Ukraine", "Astrakhan", "Transcaucasia"])
      assert.equal(game.politics.fcm[faction].eligibleControl, side, `${id}: ${faction}`)
  }
})

test("R25/W41: VDG and Makhno allegiance changes are explicit and timed", () => {
  const red = state()
  red.playedCards = { RED: { "action-red-09": "event" }, WHITE: {} }
  red.pieces.push({ id: "vdg", name: "VDG Army 1", faction: "VDG", side: "WHITE" })
  play("action-red-25", red, { rolls: [1] })
  assert.equal(red.pieces.find(piece => piece.id === "vdg").side, "GREEN")
  const white = state()
  white.pieces.push({ id: "makhno", name: "Makhno Army", faction: "Makhno", side: "GREEN" })
  play("action-white-41", white, { rolls: [1] })
  assert.equal(white.pieces.find(piece => piece.id === "makhno").side, "WHITE")
  assert.equal(white.events.makhnoControlExpiresAt, "end_of_action_phase")
})

test("R26/W35: random enemy hand discard removes exactly one card on die 1", () => {
  for (const [id, target] of [["action-red-26", "WHITE"], ["action-white-35", "RED"]]) {
    const game = state()
    const before = [...game.hands[target]]
    play(id, game, { rolls: [1], randomIndex: 0 })
    assert.equal(game.hands[target].length, before.length - 1)
    assert.ok(game.discard[target].includes(before[0]))
  }
})

test("R36/W36: Japanese entry is one shared war state", () => {
  for (const id of ["action-red-36", "action-white-36"]) {
    const game = play(id)
    assert.equal(game.events.japanAtWar, true)
  }
})

test("R42/W42: Southeast entry opens only for the event's side", () => {
  for (const [id, side, other] of [["action-red-42", "RED", "WHITE"], ["action-white-42", "WHITE", "RED"]]) {
    const game = play(id)
    assert.equal(game.events.southeastOpenFor?.[side], true)
    assert.notEqual(game.events.southeastOpenFor?.[other], true)
  }
})

test("R35: Far East Green conversion flips existing WHITE units", () => {
  const game = state()
  game.pieces = [1, 2, 3].map(index => ({ id: `fe-${index}`, name: `Far East WHITE ${index}`, side: "WHITE", zone_id: "Far East" }))
  play("action-red-35", game, { branch: "partisans", rolls: [1] })
  assert.equal(game.pieces.filter(piece => piece.side === "GREEN").length, 3)
  assert.equal(game.pieces.length, 3, "conversion does not add extra units")
})

test("W8: Allied activation and faction-marker lock are persistent effects", () => {
  const game = state()
  for (const name of ["Britain", "France", "USA"]) game.politics.fcm[name].control = "WHITE"
  play("action-white-08", game)
  assert.equal(game.events.westernAlliesActivatable, true)
  for (const name of ["Britain", "France", "USA"])
    assert.equal(game.politics.fcm[name].locked, true, name)
})

test("W34: Finland-Russia border opens after W24 and White Finland control", () => {
  const game = state()
  game.playedCards = { WHITE: { "action-white-24": "event" }, RED: {} }
  game.politics.fcm.Finland.control = "WHITE"
  play("action-white-34", game, { rollsByFaction: { Estonia: 1, Latvia: 6, Lithuania: 6 } })
  assert.equal(game.events.finlandRussiaBorderOpen, true)
  assert.equal(game.politics.influence.WHITE.Estonia, 1)
})
