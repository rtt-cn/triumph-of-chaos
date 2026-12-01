"use strict"
const test = require("node:test")
const { assert, subject, fixture } = require("./support/contract.cjs")

test("factions: all 18 factions have unique IDs and a category", () => {
  const factions = subject("lib/factions.js")
  assert.equal(factions.FACTIONS.length, 18)
  assert.equal(new Set(factions.FACTIONS.map(f => f.id)).size, 18)
  assert.ok(factions.FACTIONS.every(f => ["republic", "country", "major_power"].includes(f.category)))
})

test("factions: WHITE can activate only one multi-space region before link-up", () => {
  const canActivateTogether = subject("lib/factions.js", "canActivateTogether")
  assert.equal(canActivateTogether({ side: "WHITE", linkedUp: false, regions: ["North", "South"] }), true)
  assert.equal(canActivateTogether({ side: "WHITE", linkedUp: false, regions: ["North", "North", "South", "South"] }), false)
  assert.equal(canActivateTogether({ side: "WHITE", linkedUp: true, regions: ["North", "South"] }), true)
})

test("factions: Ukrainian forces on either side obey non-cooperation", () => {
  const canCooperate = subject("lib/factions.js", "canCooperate")
  for (const side of ["RED", "WHITE"])
    assert.equal(canCooperate({ side, factions: ["Ukraine", "Russian"] }), false)
})

test("factions: neutral Czech units may permit supply tracing", () => {
  const canTraceSupplyThrough = subject("lib/factions.js", "canTraceSupplyThrough")
  assert.equal(canTraceSupplyThrough({ faction: "Czech Legion", control: "NEUTRAL", side: "WHITE" }), true)
})

test("factions: Polish peace may trigger by WHITE AC46 or RED control", () => {
  const triggerPolishPeace = subject("lib/factions.js", "triggerPolishPeace")
  assert.equal(triggerPolishPeace({ cardEvent: "action-white-46", redControlsPolishVCs: false }), true)
  assert.equal(triggerPolishPeace({ cardEvent: null, redControlsPolishVCs: true }), true)
  assert.equal(triggerPolishPeace({ cardEvent: null, redControlsPolishVCs: false }), false)
})

test("factions: conquered Makhno goes GREEN only under its option", () => {
  const resolveMakhnoConquest = subject("lib/factions.js", "resolveMakhnoConquest")
  assert.equal(resolveMakhnoConquest({ makhno_goes_green: true }).control, "GREEN")
  assert.equal(resolveMakhnoConquest({ makhno_goes_green: false }).removed, true)
})

test("factions: RED and WHITE control are not collapsed with neutral/conquered", () => {
  const setFactionControl = subject("lib/factions.js", "setFactionControl")
  const game = fixture("base-state.json")
  setFactionControl(game, "Finland", "NEUTRAL")
  assert.equal(game.politics.fcm.Finland.control, "NEUTRAL")
  setFactionControl(game, "Finland", "WHITE")
  assert.equal(game.politics.fcm.Finland.control, "WHITE")
})

test("factions: republic unit outside home region faces logistics check with FAQ exceptions", () => {
  const republicOutOfHomeCheck = subject("lib/factions.js", "republicOutOfHomeCheck")
  assert.equal(republicOutOfHomeCheck({ faction: "Ukraine", outsideHome: true, exception: false }).required, true)
  assert.equal(republicOutOfHomeCheck({ faction: "Ukraine", outsideHome: false, exception: false }).required, false)
  assert.equal(republicOutOfHomeCheck({ faction: "Ukraine", outsideHome: true, exception: true }).required, false)
})

test("factions: in-fighting violation is blocked only in strict mode", () => {
  const canViolateInFighting = subject("lib/factions.js", "canViolateInFighting")
  assert.equal(canViolateInFighting({ strict_in_fighting: true, no_in_fighting: false }), false)
  assert.equal(canViolateInFighting({ strict_in_fighting: false, no_in_fighting: false }), true)
  assert.equal(canViolateInFighting({ strict_in_fighting: false, no_in_fighting: true }), true)
})
