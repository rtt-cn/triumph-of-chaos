"use strict"
const test = require("node:test")
const { assert, subject, fixture, read } = require("./support/contract.cjs")

// FAQ is the sole authority for corrections. These scenarios deliberately
// assert game consequences, rather than accepting a matching prose flag.
const campaign = () => subject("rules.js").setup(14327, "Campaign")

test("FAQ p1: Krasnov is a cavalry leader and recovery uses natural 1 or 6", () => {
  const leader = subject("lib/leaders.js", "leaderCapabilities")("Krasnov")
  const recovers = subject("lib/logistics.js", "leaderRecovers")
  assert.equal(leader.cavalry, true)
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(recovers), [true, false, false, false, false, true])
})

test("FAQ p2: leader death from a double six costs no VP; OOS or failed retreat does", () => {
  const loss = subject("lib/leaders.js", "leaderLossVP")
  assert.equal(loss({ leader: "Trotsky", rating: 4, cause: "double_six" }), 0)
  assert.equal(loss({ leader: "Trotsky", rating: 4, cause: "out_of_supply" }), 4)
  assert.equal(loss({ leader: "Lenin", rating: 1, cause: "failed_retreat" }), 4)
})

test("FAQ p1: WHITE may activate multiple spaces in one region before link-up, but not in two", () => {
  const canActivate = subject("lib/factions.js", "canActivateTogether")
  assert.equal(canActivate({ side: "WHITE", linkedUp: false, regions: ["North", "North", "South"] }), true)
  assert.equal(canActivate({ side: "WHITE", linkedUp: false, regions: ["North", "North", "South", "South"] }), false)
  assert.equal(canActivate({ side: "WHITE", linkedUp: true, regions: ["North", "North", "South", "South"] }), true)
})

test("FAQ p2: WHITE home-region deployment limits end at link-up", () => {
  const allowed = subject("lib/factions.js", "canOperateOutsideHome")
  assert.equal(allowed({ faction: "Siberian", region: "Don", linkedUp: false }), false)
  assert.equal(allowed({ faction: "Siberian", region: "Don", linkedUp: true }), true)
  assert.equal(allowed({ faction: "Don Cossacks", region: "Don", linkedUp: false }), true)
})

test("FAQ p1: attrition supply saves a unit from elimination without restoring full-supply privileges", () => {
  const effects = subject("lib/logistics.js", "resolveSupplyEffects")({ status: "out", attritionSupply: true })
  assert.equal(effects.attritionElimination, false)
  assert.equal(effects.activationPenalty, true)
  assert.equal(effects.combatPenalty, true)
  assert.equal(effects.effectiveStatus, "out")
})

test("FAQ p1: 1920 Far East withdrawal and individual Green/insurrection checks", () => {
  const resolve = subject("lib/logistics.js", "resolveWrapUp")
  const units = [
    { id: "japan", kind: "foreign", faction: "Japan" },
    { id: "china", kind: "foreign", faction: "China" },
    { id: "mongolia", kind: "foreign", faction: "Mongolia", camp: "RED" },
    { id: "green1", kind: "green" }, { id: "green2", kind: "green" },
    { id: "ia-vc", kind: "insurrection", occupiesVC: true },
    { id: "ia-field", kind: "insurrection", occupiesVC: false }
  ]
  const dice = { foreign: 1, green1: 2, green2: 3, "ia-field": 1 }
  assert.deepEqual(resolve({ turn: 9, units, dice }).removed.sort(), ["green1", "ia-field"].sort())
  assert.deepEqual(resolve({ turn: 10, units, dice }).removed.sort(),
    ["japan", "china", "mongolia", "green1", "ia-field"].sort())
})

test("FAQ p3: paper setup uses Tula, WHITE 322 and no phantom 327", () => {
  const data = subject("data.js")
  const game = campaign()
  const tula = data.spaces.find(space => space.name === "Tula")
  const zone322 = data.spaces.find(space => space.printed_number === "322")
  assert.ok(tula)
  assert.equal(data.spaces.some(space => space.printed_number === "327"), false)
  assert.equal(game.control[zone322.id], "WHITE")
  assert.equal(tula.rc, 1)
  assert.equal(game.resources.RED, 8)
  assert.equal(game.pieces.some(piece => /Kovrov/i.test(piece.name)), false)
})

test("FAQ p5: involvement milestones lock after reaching Limited/Co-op or Ukraine Only", () => {
  const move = subject("lib/politics.js", "moveInvolvement")
  let poland = { track: "Poland", level: "Poland Only", highestReached: "Poland Only" }
  poland = move(poland, "Limited")
  assert.equal(poland.highestReached, "Limited")
  assert.throws(() => move(poland, "Poland Only"))
  poland = move(poland, "Limited CO-OP")
  assert.throws(() => move(poland, "Limited"))
  const ukraine = move({ track: "Ukraine", level: "Ukraine NO ACT", highestReached: "Ukraine NO ACT" }, "Ukraine Only")
  assert.throws(() => move(ukraine, "Ukraine NO ACT"))
})

test("FAQ p5: republic home-region check exempts Makhno, Turkistan and Khiva by identity", () => {
  const check = subject("lib/factions.js", "republicOutOfHomeCheck")
  for (const faction of ["Makhno", "Turkistan", "Khiva"])
    assert.equal(check({ faction, outsideHome: true }).required, false, faction)
  assert.equal(check({ faction: "Ukraine", outsideHome: true }).required, true)
  const resolve = subject("lib/logistics.js", "resolveRepublicWrapUp")
  assert.equal(resolve({ faction: "Ukraine", outsideHome: true, die: 1 }).eliminated, true)
  assert.equal(resolve({ faction: "Ukraine", outsideHome: true, die: 2 }).eliminated, false)
  assert.equal(resolve({ faction: "Khiva", outsideHome: true, die: 1 }).eliminated, false)
})

test("FAQ p5: RED Transcaucasia army is supplied in its home territory", () => {
  const status = subject("lib/logistics.js", "factionSupplyStatus")
  assert.equal(status({ faction: "Transcaucasia", side: "RED", inHomeRegion: true, networkStatus: "out" }), "full")
  assert.equal(status({ faction: "Transcaucasia", side: "RED", inHomeRegion: false, networkStatus: "out" }), "out")
})

test("FAQ p5: Ukrainian non-cooperation applies to RED and WHITE and Peasants are insurrection forces", () => {
  const cooperate = subject("lib/factions.js", "canCooperate")
  for (const side of ["RED", "WHITE"])
    assert.equal(cooperate({ side, factions: ["Ukraine", "Russian"] }), false)
  const setup = subject("lib/factions.js", "resolveUkrainianVariableSetup")({ rolls: { peasant1: 1, peasant2: 2, peasant3: 1 } })
  const peasant3 = setup.pieces.find(piece => piece.name === "Peasant Army 3")
  assert.ok(peasant3)
  assert.equal(peasant3.kind, "insurrection")
  assert.equal(setup.pieces.some(piece => /REB CPBu|Ukrainian Green/.test(piece.name)), false)
  assert.equal(setup.pieces.filter(piece => piece.name === "Polish Ukraine Legion Army").length <= 1, true)
})

test("FAQ p5: Finnish forces ignore Road 2; Baltic reinforcements need control but no die", () => {
  const map = subject("lib/map.js")
  const road2 = map.createMap().edges.find(edge => edge.type === "road2" && edge.review_status === "confirmed_visual")
  assert.ok(road2)
  assert.equal(map.isLegalStep({ from: road2.from, to: road2.to, faction: "Finland" }), false)
  assert.equal(map.isLegalStep({ from: road2.from, to: road2.to, faction: "Russian" }), true)
  const event = subject("lib/action-events.js", "getActionEvent")("action-white-37")
  const game = fixture("base-state.json")
  game.politics.fcm.Estonia = { control: "WHITE" }
  event.apply(game, { faction: "Estonia" })
  assert.equal(game.pieces.filter(piece => piece.faction === "Estonia" && piece.sourceEvent === "action-white-37").length, 2)
})

test("FAQ pp5-6: WHITE Polish peace checks occupied external VCs and awards a capped one-time VP", () => {
  const resolve = subject("lib/victory.js", "resolvePolishPeace")
  const game = fixture("base-state.json")
  game.politics.polandOutsideVCs = ["vc-a", "vc-b"]
  game.politics.polishControlledVCs = Array.from({ length: 9 }, (_, n) => `vc-${n}`)
  assert.equal(resolve(game, { trigger: "WHITE_AC46", die: 3 }).peace, false)
  assert.equal(resolve(game, { trigger: "WHITE_AC46", die: 2 }).peace, true)
  assert.equal(game.vp, 16)
  for (const faction of ["Poland", "West Ukraine", "Belarus", "Lithuania"])
    assert.equal(game.politics.fcm[faction].control, "NEUTRAL")
  assert.equal(resolve(game, { trigger: "WHITE_AC46", die: 1 }).vpAwarded, 0)
})

test("FAQ p6: RED Polish peace has automatic two-VC trigger and withdrawal, repair and VP consequences", () => {
  const resolve = subject("lib/victory.js", "resolvePolishPeace")
  const game = fixture("base-state.json")
  const outcome = resolve(game, { trigger: "RED_VC", redPolishVCs: 2, die: 1, repairDie: 1 })
  assert.equal(outcome.peace, true)
  assert.equal(outcome.immediateRepairRS, 3)
  assert.equal(game.politics.polishPeace.westernAlliesWithdrawn, true)
  assert.equal(game.politics.polishPeace.whitePortRCCapacity, 0)
  assert.equal(game.politics.polishPeace.redVPPerTurn, 4)
  assert.equal(game.politics.fcm.Poland.control, "NEUTRAL")
})

test("FAQ p6: RED one-VC Polish peace uses consecutive-turn modifier", () => {
  const resolve = subject("lib/victory.js", "resolvePolishPeace")
  const fresh = fixture("base-state.json")
  assert.equal(resolve(fresh, { trigger: "RED_VC", redPolishVCs: 1, consecutiveTurns: 1, die: 2 }).peace, false)
  assert.equal(resolve(fresh, { trigger: "RED_VC", redPolishVCs: 1, consecutiveTurns: 2, die: 2 }).peace, true)
})

test("FAQ p6: Central Powers may repair a dotted unit for exactly two RS but never rebuild it", () => {
  const canSpend = subject("lib/logistics.js", "canSpendRS")
  const base = { side: "WHITE", faction: "Central Powers", dotted: true, action: "repair" }
  assert.equal(canSpend({ ...base, available: 2, cost: 1 }), false)
  assert.equal(canSpend({ ...base, available: 2, cost: 2 }), true)
  assert.equal(canSpend({ ...base, available: 3, cost: 2, action: "rebuild" }), false)
})

test("FAQ p4: each SR unit on CP withdrawal resolves individually; Kappel always joins WHITE", () => {
  const resolve = subject("lib/factions.js", "resolveSRWithdrawal")
  const outcome = resolve({ units: ["SR corps 1", "SR corps 2", "Kappel"],
    dice: { "SR corps 1": 1, "SR corps 2": 6, Kappel: 1 }, pitModifier: 0 })
  assert.deepEqual(outcome.RED, ["SR corps 1"])
  assert.deepEqual(outcome.WHITE.sort(), ["SR corps 2", "Kappel"].sort())
  assert.deepEqual(outcome.eliminated, [])
})

test("FAQ p7: correction provenance identifies W26 forced attack despite printed FAQ W25 typo", () => {
  const source = read("docs/cards/ACTION_EFFECT_TEST_PLAN.md")
  assert.match(source, /W25[\s\S]*W26/)
  const corrected = subject("lib/action-events.js", "getActionEvent")("action-white-26")
  const recruitment = subject("lib/action-events.js", "getActionEvent")("action-white-25")
  assert.equal(corrected.kind, "forced_attack")
  assert.notEqual(recruitment.kind, "forced_attack")
})
