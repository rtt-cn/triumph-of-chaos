"use strict"
const test = require("node:test")
const { assert, subject, fixture } = require("./support/contract.cjs")

test("politics: both sides commit one hidden AC to each of three boxes", () => {
  const commitBid = subject("lib/politics.js", "commitBid")
  const visibleBids = subject("lib/politics.js", "visibleBids")
  const game = fixture("base-state.json")
  commitBid(game, "RED", "RED", "action-red-01")
  assert.equal(game.politics.bids.RED.RED, "action-red-01")
  assert.equal(visibleBids(game, "WHITE").RED.RED, null)
  assert.throws(() => commitBid(game, "RED", "RED", "action-red-02"))
})

test("politics: FAQ-corrected card faces identify Bluff and Influence", () => {
  const politicalCards = subject("lib/politics.js").politicalCards
  assert.ok(politicalCards)
  assert.equal(politicalCards.RED.bluff.number, 54)
  assert.equal(politicalCards.RED.influence.number, 55)
  assert.equal(politicalCards.WHITE.bluff.number, 54)
  assert.equal(politicalCards.WHITE.influence.number, 55)
})

test("politics: standard PC generation follows the printed worked example", () => {
  const politicalCardGeneration = subject("lib/politics.js", "politicalCardGeneration")
  assert.deepEqual(politicalCardGeneration(4, 3), {
    count: 3, selectingSide: "RED", selectCount: 1, randomCount: 2
  })
})

test("politics: net IP moves FCM by two per box, three to leave control, then clears IP", () => {
  const politics = subject("lib/politics.js")
  const game = subject("rules.js").setup(14327, "Campaign")
  game.politics.fcm.Belarus = { position: "NEUTRAL", control: "NEUTRAL" }
  game.politics.influence = { RED: { Belarus: 2 }, WHITE: { Belarus: 0 } }
  politics.resolveInfluence(game)
  assert.equal(game.politics.fcm.Belarus.position, "RED_INFLUENCE")
  game.politics.influence.RED.Belarus = 2
  politics.resolveInfluence(game)
  assert.equal(game.politics.fcm.Belarus.control, "RED")
  game.politics.influence.WHITE.Belarus = 2
  politics.resolveInfluence(game)
  assert.equal(game.politics.fcm.Belarus.control, "RED")
  game.politics.influence.WHITE.Belarus = 3
  politics.resolveInfluence(game)
  assert.equal(game.politics.fcm.Belarus.position, "RED_INFLUENCE")
  assert.equal(game.politics.influence.WHITE.Belarus, undefined)
})

test("politics: a direct AC FCM shift survives the following political resolution", () => {
  const game = subject("rules.js").setup(14327, "Campaign")
  subject("lib/action-events.js").getActionEvent("action-red-44").apply(game, { rolls: [3] })
  assert.equal(game.politics.fcm.Poland.position, -1)
  subject("lib/politics.js").resolveInfluence(game)
  assert.equal(game.politics.fcm.Poland.position, "RED_INFLUENCE")
})

test("politics: political choices stay secret until the prescribed reveal", () => {
  const selectPoliticalCard = subject("lib/politics.js", "selectPoliticalCard")
  const visiblePoliticalCards = subject("lib/politics.js", "visiblePoliticalCards")
  const revealPoliticalCards = subject("lib/politics.js", "revealPoliticalCards")
  const game = fixture("base-state.json")
  game.politics.candidates = { RED: ["political-red-01", "political-red-02"] }
  selectPoliticalCard(game, "RED", "RED", "political-red-01")
  assert.deepEqual(visiblePoliticalCards(game, "WHITE"), [])
  revealPoliticalCards(game)
  assert.ok(visiblePoliticalCards(game, "WHITE").includes("political-red-01"))
})

test("politics: only one declared non-IP PC effect per side per phase", () => {
  const applyPoliticalCard = subject("lib/politics.js", "applyPoliticalCard")
  const game = fixture("base-state.json")
  game.politics.effectUsed = { RED: false, WHITE: false }
  applyPoliticalCard(game, "RED", { id: "political-red-06", ip: 2, special: "replacement" }, true)
  assert.equal(game.politics.effectUsed.RED, true)
  assert.throws(() => applyPoliticalCard(game, "RED", { id: "political-red-10", ip: 1, special: "bonus" }, true))
})

test("politics: PIT threshold cannot backslide after FAQ lock", () => {
  const movePIT = subject("lib/politics.js", "movePIT")
  const game = fixture("base-state.json")
  game.politics.pit.Poland = { value: 4, floor: 4 }
  assert.throws(() => movePIT(game, "Poland", -1))
  assert.equal(game.politics.pit.Poland.value, 4)
})

test("politics: political phase ends after turn 9", () => {
  const hasPoliticalPhase = subject("lib/politics.js", "hasPoliticalPhase")
  assert.equal(hasPoliticalPhase(9), true)
  assert.equal(hasPoliticalPhase(10), false)
})

test("politics: FAQ p.6 Central Powers withdrawal table is complete", () => {
  const cpWithdrawalResult = subject("lib/politics.js", "cpWithdrawalResult")
  const expected = [
    ["NYET", "1B", "2B"], ["1B", "1B 1R", "2B 1R"],
    ["1B", "2B", "3B 1R"], ["1B 1R", "2B 1R", "3B 2R"],
    ["1B 1R", "2B 2R", "3B 3R"], ["1B 2R", "2B 3R", "3B 4R"]
  ]
  for (let die = 1; die <= 6; ++die)
    for (let column = 1; column <= 3; ++column)
      assert.equal(cpWithdrawalResult(die, column), expected[die - 1][column - 1])
})
