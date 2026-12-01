"use strict"
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")

test("victory: VC and event VP ledger has attributable entries", () => {
  const victoryPoints = subject("lib/victory.js", "victoryPoints")
  const result = victoryPoints({ vcDifferential: 3, conqueredRepublics: 2, withdrawalLosses: 1, violatedInFighting: -1, leaderLosses: -2, whiteLinkup: 1, eventVP: 2 })
  assert.equal(result.total, 6)
  assert.equal(result.entries.length, 7)
  assert.ok(result.entries.every(entry => entry.source_ref))
})

test("victory: ordinary early victory needs threshold and successful die", () => {
  const earlyVictory = subject("lib/victory.js", "earlyVictory")
  assert.equal(earlyVictory({ side: "RED", controlsAllRedHome: true, ukrainianVCs: 2, enemyHomeVCs: 5, vp: 0, die: 5 }).winner, "RED")
  assert.equal(earlyVictory({ side: "RED", controlsAllRedHome: true, ukrainianVCs: 2, enemyHomeVCs: 4, vp: 34, die: 6 }).winner, null)
  assert.equal(earlyVictory({ side: "WHITE", controlsAllWhiteHome: true, enemyHomeVCs: 0, vp: 35, die: 5 }).winner, "WHITE")
  assert.equal(earlyVictory({ side: "WHITE", controlsAllWhiteHome: false, enemyHomeVCs: 5, vp: 35, die: 6 }).winner, null)
})

test("victory: natural one cannot win even with modifiers", () => {
  const earlyVictory = subject("lib/victory.js", "earlyVictory")
  assert.equal(earlyVictory({ side: "WHITE", controlsAllWhiteHome: true, enemyHomeVCs: 7, vp: 50, die: 1, modifier: 5 }).winner, null)
})

test("victory: WHITE capture of Moskva or Petrograd is a separate early path", () => {
  const earlyVictory = subject("lib/victory.js", "earlyVictory")
  assert.equal(earlyVictory({ side: "WHITE", controlsAllWhiteHome: true, controlsMoskva: true, controlsPetrograd: false, die: 5 }).winner, "WHITE")
  assert.equal(earlyVictory({ side: "WHITE", controlsAllWhiteHome: true, controlsMoskva: false, controlsPetrograd: true, die: 5 }).winner, "WHITE")
})

test("victory: RED home-region condition uses both home-region sets", () => {
  const earlyVictory = subject("lib/victory.js", "earlyVictory")
  assert.equal(earlyVictory({ side: "RED", controlsAllRedHome: true, ukrainianVCs: 2, controlsAllWhiteHomeExceptFarEast: true, die: 5 }).winner, "RED")
  assert.equal(earlyVictory({ side: "RED", controlsAllRedHome: true, ukrainianVCs: 2, controlsAllWhiteHomeExceptFarEast: false, die: 5 }).winner, null)
})

test("victory: turn 16 RED needs Poland, both Ukrainian VCs, Omsk and Sevastopol", () => {
  const finalVictory = subject("lib/victory.js", "finalVictory")
  const conditions = { turn: 16, polishPeace: true, polandOutsideVC: true, ukrainianVCs: 2, omsk: "RED", sevastopol: "RED" }
  assert.equal(finalVictory(conditions), "RED")
  for (const patch of [{ polishPeace: false }, { ukrainianVCs: 1 }, { omsk: "WHITE" }, { sevastopol: "WHITE" }])
    assert.equal(finalVictory({ ...conditions, ...patch }), "WHITE")
  assert.equal(finalVictory({ ...conditions, polishPeace: false, polandOutsideVC: false }), "RED")
})

test("victory: terminal state freezes result and no later actions are legal", () => {
  const declareVictory = subject("lib/victory.js", "declareVictory")
  const game = { active: "RED", result: null, log: [], turn: 16 }
  declareVictory(game, "WHITE", "end of campaign")
  assert.equal(game.active, "None")
  assert.equal(game.result, "WHITE")
  assert.throws(() => declareVictory(game, "RED", "late correction"))
})
