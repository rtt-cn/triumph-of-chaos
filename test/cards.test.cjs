"use strict"
const test = require("node:test")
const { assert, subject, fixture, read } = require("./support/contract.cjs")

const sourceCardIds = [...read("csv/cards.csv").matchAll(/^(?:action|political|lc)-[^,\r\n]+,/gm)].map(match => match[0].slice(0, -1))
assert.equal(sourceCardIds.length, 221, "Card-face source inventory changed; update tests with source review")

for (const id of sourceCardIds) {
  test(`card face: ${id} has accepted source provenance`, () => {
    const getCard = subject("lib/cards.js", "getCard")
    const card = getCard(id)
    assert.equal(card.id, id)
    assert.ok(card.image && card.source_ref, id)
    if (card.category !== "action") assert.ok(card.title, id)
    assert.equal(card.review_status, "verified", id)
    assert.equal(card.face_acceptance, "approved_by_user", id)
  })
}

test("cards: action decks are split by side and year, not merely card number", () => {
  const catalog = subject("lib/cards.js", "catalog")
  const cards = catalog()
  assert.equal(cards.filter(c => c.category === "action" && c.side === "RED").length, 55)
  assert.equal(cards.filter(c => c.category === "action" && c.side === "WHITE").length, 55)
  assert.equal(new Set(cards.map(c => c.id)).size, cards.length)
  assert.ok(cards.find(c => c.id === "action-red-01").era)
})

test("cards: 1919 and 1920 cards enter on turns 4 and 10", () => {
  const eligibleActionCards = subject("lib/cards.js", "eligibleActionCards")
  for (const [turn, allowed] of [[3, [1918]], [4, [1918, 1919]], [9, [1918, 1919]], [10, [1918, 1919, 1920]]])
    assert.deepEqual([...new Set(eligibleActionCards("RED", turn).map(c => Number(c.era)))].sort(), allowed)
})

test("cards: starred event is removed while ordinary event is discarded", () => {
  const playCard = subject("lib/cards.js", "playCard")
  const game = fixture("base-state.json")
  playCard(game, "RED", { id: "starred", remove_after_event: true, event_steps: [] }, "event")
  assert.ok(game.removed.RED.includes("starred"))
  playCard(game, "RED", { id: "ordinary", remove_after_event: false, event_steps: [] }, "event")
  assert.ok(game.discard.RED.includes("ordinary"))
})

test("cards: a single AC cannot fund both operations and replacements", () => {
  const playCard = subject("lib/cards.js", "playCard")
  const game = fixture("base-state.json")
  playCard(game, "RED", { id: "action-red-01", value: 3 }, "ops")
  assert.throws(() => playCard(game, "RED", { id: "action-red-01", value: 3 }, "rs"))
})

test("cards: consecutive SR, RS or reinforcement rounds for one side are blocked", () => {
  const canUseMode = subject("lib/cards.js", "canUseMode")
  for (const mode of ["sr", "rs", "reinforcement"])
    assert.equal(canUseMode({ lastRoundMode: "sr", currentRound: 4 }, mode, 5), false)
  assert.equal(canUseMode({ lastRoundMode: "sr", currentRound: 4 }, "event", 5), true)
})

test("cards: Bluff and Influence are political-only, then set aside", () => {
  const resolvePoliticalBidCard = subject("lib/cards.js", "resolvePoliticalBidCard")
  const game = fixture("base-state.json")
  for (const number of [54, 55]) {
    const id = `action-red-${number}`
    resolvePoliticalBidCard(game, "RED", id)
    assert.ok(game.politicalAside.RED.includes(id))
    assert.ok(!game.discard.RED?.includes(id))
  }
})

test("cards: every playable card has a specific handler and verified face/FAQ provenance", () => {
  const validateCardRegistry = subject("lib/cards.js", "validateCardRegistry")
  const report = validateCardRegistry()
  assert.equal(report.missingHandlers.length, 0)
  assert.equal(report.unverifiedFaces.length, 0)
  assert.equal(report.missingSourceRefs.length, 0)
  assert.equal(report.unappliedFaqCorrections.length, 0)
  assert.equal(report.actionCount, 110)
  assert.equal(report.politicalCount, 66)
  assert.equal(report.activeLeaderCount, 44)
})

test("cards: FAQ PC1 and PC47 override generic printed interpretations", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const game = fixture("base-state.json")
  game.tsar = { alive: true }
  resolvePoliticalEvent(game, 1)
  assert.equal(game.tsar.alive, true)
  assert.equal(game.politics.influence.WHITE.Britain, 2)
  assert.equal(game.politics.influence.WHITE.Ukraine, 1)
  assert.equal(game.politics.influence.RED.Makhno, 2)
  assert.equal(game.politics.influence.RED.Turkistan, 1)
  const before = structuredClone(game)
  resolvePoliticalEvent(game, 47)
  assert.deepEqual(game, before)
})

test("cards: verified PC2–PC5 apply their printed IP and white RS", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const game = fixture("base-state.json")
  resolvePoliticalEvent(game, 2)
  assert.equal(game.politics.influence.RED.Transcaucasia, 2)
  assert.equal(game.politics.influence.WHITE.Astrakhan, 2)
  resolvePoliticalEvent(game, 3)
  resolvePoliticalEvent(game, 4)
  assert.equal(game.politics.replacementSteps.WHITE, 4)
  assert.equal(game.politics.influence.WHITE.Ukraine, 3)
  resolvePoliticalEvent(game, 5)
  assert.equal(game.politics.influence.RED.Makhno, 3)
  assert.equal(game.politics.influence.RED.Latvia, 1)
})

test("cards: verified PC6–PC10 apply printed IP, red RS, and Baltic faction RS", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const game = fixture("base-state.json")
  game.politics.fcm = {
    Estonia: { control: "RED" }, Latvia: { control: "RED" }, Lithuania: { control: "WHITE" }
  }
  for (const number of [6, 7, 8, 9, 10]) resolvePoliticalEvent(game, number)
  assert.equal(game.politics.replacementSteps.RED, 3)
  assert.equal(game.politics.factionReplacementSteps.Estonia, 1)
  assert.equal(game.politics.factionReplacementSteps.Latvia, 1)
  assert.equal(game.politics.factionReplacementSteps.Lithuania, undefined)
  assert.equal(game.politics.influence.RED["Central Powers"], 4)
  assert.equal(game.politics.influence.RED.Estonia, 5)
})

test("cards: verified PC11–PC15 apply controlled-Finland RS and active PIT shifts", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const game = fixture("base-state.json")
  game.politics.fcm.Finland = { control: "RED" }
  game.politics.pit = { Polish: { value: 3, active: true }, Japanese: { value: 3, active: true } }
  for (const number of [11, 12, 13, 14, 15]) resolvePoliticalEvent(game, number)
  assert.equal(game.politics.factionReplacementSteps.Finland, 2)
  assert.equal(game.politics.replacementSteps.RED, 1)
  assert.equal(game.politics.pit.Polish.value, 2)
  assert.equal(game.politics.pit.Japanese.value, 3)
  assert.equal(game.politics.influence.RED.Turkistan, 6)
})

test("cards: verified PC16–PC22 apply faction RS, selection restrictions, PIT and IP", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const useLeaderCapability = subject("lib/combat.js", "useLeaderCapability")
  const canSpendRS = subject("lib/logistics.js", "canSpendRS")
  const game = fixture("base-state.json")
  game.politics.fcm = { Ukraine: { control: "RED" }, Makhno: { control: "RED" } }
  game.politics.pit = { Ukrainian: { value: 1, active: true } }
  for (const number of [16, 17, 18]) resolvePoliticalEvent(game, number)
  resolvePoliticalEvent(game, 19, "RED")
  resolvePoliticalEvent(game, 20, "WHITE")
  for (const number of [21, 22]) resolvePoliticalEvent(game, number)
  assert.equal(game.politics.factionReplacementSteps.Ukraine, 2)
  assert.equal(game.politics.factionReplacementSteps.Makhno, 1)
  assert.equal(game.politics.replacementSteps.RED, 2)
  assert.equal(game.politics.pit.Ukrainian.value, 2)
  assert.equal(game.politics.influence.RED.Ukraine, 5)
  assert.throws(() => useLeaderCapability(game, "Krasnov", "cavalry"))
  assert.equal(canSpendRS({ side: "RED", faction: "Ukraine", available: 2, cost: 1, turnRestrictions: game.politics.turnRestrictions }), false)
})

test("cards: verified PC23–PC27 apply Ukrainian, Finnish and western-allied conditional effects", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const game = fixture("base-state.json")
  game.politics.fcm = Object.fromEntries([
    ["Ukraine", "WHITE"], ["West Ukraine", "WHITE"], ["Finland", "WHITE"],
    ["Belarus", "RED"], ["Makhno", "RED"], ["Khiva", "RED"],
    ["Britain", "WHITE"], ["France", "WHITE"], ["USA", "WHITE"]
  ].map(([id, control]) => [id, { control }]))
  game.politics.pit = { Ukrainian: { value: 3, active: true } }
  for (const number of [23, 24, 25, 26, 27]) resolvePoliticalEvent(game, number)
  assert.equal(game.politics.pit.Ukrainian.value, 2)
  assert.equal(game.politics.factionReplacementSteps.Ukraine, 1)
  assert.equal(game.politics.factionReplacementSteps["West Ukraine"], 1)
  assert.equal(game.politics.factionReplacementSteps.Finland, 1)
  assert.equal(game.politics.replacementSteps.WHITE, 4)
  assert.equal(game.politics.influence.WHITE.Britain, 3)
})

test("cards: verified PC28–PC32 queue NO ACT and update multiple involvement tracks", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const game = fixture("base-state.json")
  game.politics.pit = {
    Ukrainian: { value: 1, active: true }, Polish: { value: 1, active: true },
    "Socialist Revolutionaries": { value: 2, active: true }
  }
  for (const number of [28, 29, 30, 31, 32]) resolvePoliticalEvent(game, number)
  assert.equal(game.politics.pendingNoAct[0].sourceCardId, "political-green-28")
  assert.equal(game.politics.replacementSteps.WHITE, 2)
  assert.equal(game.politics.pit.Ukrainian.value, 2)
  assert.equal(game.politics.pit.Polish.value, 2)
  assert.equal(game.politics.pit["Socialist Revolutionaries"].value, 2)
  assert.equal(game.politics.influence.RED.Ukraine, 3)
})

test("cards: verified PC33–PC37 use seeded aid roll and active PIT shifts", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const game = fixture("base-state.json")
  game.politics.pit = {
    Japanese: { value: 1, active: true }, Polish: { value: 1, active: true },
    Ukrainian: { value: 1, active: true }
  }
  const copy = structuredClone(game)
  for (const number of [33, 34, 35, 36, 37]) {
    resolvePoliticalEvent(game, number)
    resolvePoliticalEvent(copy, number)
  }
  assert.deepEqual(game, copy)
  const die = game.politics.randomResults[0].die
  assert.ok(die >= 1 && die <= 6)
  assert.equal(game.politics.replacementSteps?.WHITE || 0, die <= 3 ? 2 : 0)
  assert.equal(game.politics.pit.Japanese.value, 3)
  assert.equal(game.politics.pit.Polish.value, 3)
  assert.equal(game.politics.pit.Ukrainian.value, 3)
  assert.equal(game.politics.influence.RED.Poland, 4)
})

test("cards: verified PC38–PC44 preserve faction RS allocation choices and active PIT shifts", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const game = fixture("base-state.json")
  game.politics.fcm = Object.fromEntries([
    ["Estonia", "WHITE"], ["Latvia", "WHITE"], ["Lithuania", "RED"],
    ["Britain", "WHITE"], ["France", "WHITE"], ["USA", "WHITE"]
  ].map(([id, control]) => [id, { control }]))
  game.politics.pit = {
    Ukrainian: { value: 3, active: true }, Japanese: { value: 1, active: true },
    "Socialist Revolutionaries": { value: 3, active: true }
  }
  for (const number of [38, 39, 40, 41, 42, 43, 44]) resolvePoliticalEvent(game, number)
  assert.deepEqual(game.politics.pendingFactionRS.map(item => [item.sourceCardId, item.count]), [
    ["political-green-38", 3], ["political-green-44", 2]
  ])
  assert.deepEqual(game.politics.pendingFactionRS[0].eligible, ["Estonia", "Latvia"])
  assert.equal(game.politics.factionReplacementSteps.Britain, 2)
  assert.equal(game.politics.pit.Ukrainian.value, 1)
  assert.equal(game.politics.pit.Japanese.value, 3)
  assert.equal(game.politics.pit["Socialist Revolutionaries"].value, 3)
  assert.equal(game.politics.influence.WHITE.Britain, 7)
})

test("cards: verified PC45–PC50 enforce logistics and Ukraine restrictions", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const applyPoliticalCard = subject("lib/politics.js", "applyPoliticalCard")
  const canSpendRS = subject("lib/logistics.js", "canSpendRS")
  const isLegalStep = subject("lib/map.js", "isLegalStep")
  const game = fixture("base-state.json")
  game.politics.pit = { Polish: { value: 1, active: true } }
  for (const number of [45, 46, 48, 49, 50]) resolvePoliticalEvent(game, number)
  assert.equal(game.politics.pit.Polish.value, 2)
  assert.equal(game.politics.influence.RED.Ukraine, 0)
  assert.equal(game.politics.influence.WHITE.Ukraine, 0)
  applyPoliticalCard(game, "RED", { faction: "Ukraine", ip: 2 })
  assert.equal(game.politics.influence.RED.Ukraine, 0)
  assert.equal(canSpendRS({ side: "RED", available: 5, cost: 1, turnRestrictions: game.politics.turnRestrictions }), false)
  assert.equal(isLegalStep({ from: "zone-001", to: "zone-002", faction: "Ukraine", turnRestrictions: game.politics.turnRestrictions }), false)
  const limited = fixture("base-state.json")
  resolvePoliticalEvent(limited, 48)
  assert.equal(canSpendRS({ side: "WHITE", available: 5, cost: 1, spentThisTurn: 2, turnRestrictions: limited.politics.turnRestrictions }), false)
})

test("cards: verified PC51–PC55 apply PIT changes and Litbel's conditional RED RS", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const game = fixture("base-state.json")
  game.politics.fcm = { Lithuania: { control: "RED" }, Belarus: { control: "RED" } }
  game.politics.pit = {
    Ukrainian: { value: 1, active: true }, "Socialist Revolutionaries": { value: 1, active: true }
  }
  for (const number of [51, 52, 53, 54, 55]) resolvePoliticalEvent(game, number)
  assert.equal(game.politics.pit.Ukrainian.value, 3)
  assert.equal(game.politics.pit["Socialist Revolutionaries"].value, 3)
  assert.equal(game.politics.replacementSteps.RED, 2)
  assert.equal(game.politics.influence.RED.Makhno, 3)
  assert.equal(game.politics.influence.WHITE.Ukraine, 3)
})

test("cards: verified PC56–PC60 apply faction RS and PC57's seeded Lenin result", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const game = fixture("base-state.json")
  game.seed = 2
  game.pieces = [{ id: "Lenin", name: "Lenin", status: "full" }]
  game.politics.fcm = Object.fromEntries([
    ["Estonia", "RED"], ["Czech Legion", "WHITE"], ["Britain", "WHITE"],
    ["France", "WHITE"], ["USA", "WHITE"]
  ].map(([id, control]) => [id, { control }]))
  game.politics.pit = { Polish: { value: 1, active: true } }
  for (const number of [56, 57, 58, 59, 60]) resolvePoliticalEvent(game, number)
  assert.equal(game.pieces[0].status, "wounded")
  assert.equal(game.politics.factionReplacementSteps.Estonia, 1)
  assert.equal(game.politics.factionReplacementSteps["Czech Legion"], 1)
  assert.equal(game.politics.replacementSteps.WHITE, 2)
  assert.equal(game.politics.pit.Polish.value, 3)
  const removed = fixture("base-state.json")
  removed.seed = 1
  removed.pieces = [{ id: "Lenin", name: "Lenin", status: "full" }]
  resolvePoliticalEvent(removed, 57)
  assert.ok(!removed.pieces.some(piece => piece.name === "Lenin"))
})

test("cards: verified PC61–PC66 apply printed IP and preserve special-PC choices", () => {
  const resolvePoliticalEvent = subject("lib/cards.js", "resolvePoliticalEvent")
  const applyPoliticalCard = subject("lib/politics.js", "applyPoliticalCard")
  const game = fixture("base-state.json")
  game.seed = 1
  game.vcMarkers = { RED: 9, WHITE: 10 }
  game.politics.pit = { Polish: { value: 1, active: true } }
  resolvePoliticalEvent(game, 61)
  resolvePoliticalEvent(game, 62)
  assert.equal(game.politics.pit.Polish.value, 3)
  assert.equal(game.politics.influence.RED.USA, 3)
  resolvePoliticalEvent(game, 63, "RED")
  assert.equal(game.politics.pendingChoices[0].kind, "replace_one_each_red_white_box")
  resolvePoliticalEvent(game, 64)
  assert.equal(game.politics.pendingChoices[1].actor, "RED")
  assert.equal(game.politics.pendingChoices[1].kind, "choose_spy_option")
  applyPoliticalCard(game, "RED", { faction: "Ukraine", ip: 2 })
  resolvePoliticalEvent(game, 65)
  assert.equal(game.politics.influence.RED.Ukraine, 0)
  applyPoliticalCard(game, "RED", { faction: "Makhno", ip: 1 })
  assert.equal(game.politics.influence.RED.Makhno, 0)
  resolvePoliticalEvent(game, 66)
  assert.deepEqual(game.politics.pendingReshuffle.bottomCards, [64, 65, 66])
})

test("cards: FAQ blocks restricted events in the last two action rounds", () => {
  const canPlayEvent = subject("lib/cards.js", "canPlayEvent")
  for (const tag of ["green", "insurrection", "faction_inaction", "treachery", "makhno"])
    assert.equal(canPlayEvent({ tags: [tag] }, { round: 6, rounds: 7 }), false)
  assert.equal(canPlayEvent({ id: "action-white-41" }, { round: 7, rounds: 7 }), false)
})

test("cards: leader-card option changes leader procedure without changing ordinary AC deck", () => {
  const buildDecks = subject("lib/cards.js", "buildDecks")
  const base = buildDecks({ leader_cards: false })
  const optional = buildDecks({ leader_cards: true })
  assert.deepEqual(base.action, optional.action)
  assert.equal(optional.leader.length, 44)
})

test("cards: leader faces supply the five separate optional capability targets", () => {
  const getCard = subject("lib/cards.js", "getCard")
  const makhno = getCard("lc-brn-makhno")
  assert.deepEqual(makhno.ratings, { W: 5, P: 5, R: 3, C: 3, E: 5 })
  assert.equal(makhno.handler({}, "withdrawal").target, 5)
  assert.equal(makhno.handler({}, "counterattack").target, 3)
  const kolchak = getCard("lc-wh-kolchak")
  assert.equal(kolchak.handler({}, "exploitation").target, 1)
  assert.throws(() => kolchak.handler({}, "movement"))
})

test("cards: source filename is not used as printed leader name or duplicate identity", () => {
  const getCard = subject("lib/cards.js", "getCard")
  assert.equal(getCard("lc-red-satlin").title, "Stalin")
  assert.equal(getCard("lc-red-stalin").title, "Zhukov")
  assert.equal(getCard("lc-wh-reenov").title, "Ivano-Reenov")
  assert.equal(getCard("lc-wh-archduke").playable, false)
  assert.equal(getCard("lc-wh-archduke").variantOf, "lc-brn-archduke")
})

test("cards: all 110 action values come from visually checked faces", () => {
  const catalog = subject("lib/cards.js", "catalog")
  const cards = catalog().filter(card => card.category === "action")
  assert.equal(cards.length, 110)
  for (const card of cards) {
    assert.equal(card.value_review_status, "verified_visual", card.id)
    assert.ok(card.value_type === "variable_influence" ? card.value === null :
      Number.isInteger(card.value) && card.value >= 1 && card.value <= 5, card.id)
  }
  assert.equal(cards.find(card => card.id === "action-white-40").value, 3)
  assert.equal(cards.find(card => card.id === "action-white-48").value, 5)
})

test("cards: image-checked R2 and W1 text retains FAQ replacements", () => {
  const getCard = subject("lib/cards.js", "getCard")
  const r2 = getCard("action-red-02")
  assert.equal(r2.text_review_status, "verified_visual")
  assert.deepEqual(r2.event_branches[0].roll, {
    "1": "POL FCM 1L", "2-4": "No effect", "5-6": "UKR FCM 1R"
  })
  assert.equal(r2.event_branches[1].blocks_next_event, "action-red-44")
  const w1 = getCard("action-white-01")
  assert.equal(w1.text_review_status, "verified_visual")
  assert.match(w1.event_effect, /1 RS per turn for each of Britain, France and USA/)
  assert.match(w1.event_effect, /except the Soc Rev \/ RED Far East recruitment 1L shift/)
})
