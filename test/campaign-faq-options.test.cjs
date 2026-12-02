"use strict"
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")

function firstRoll(target) {
  const rng = subject("lib/pog-core.js").createRng
  for (let seed = 1; seed < 10000; seed++) if (rng(seed).rollDie() === target) return seed
  throw new Error("No deterministic die seed found")
}

test("campaign FAQ: an inactive leader recovers in Logistics on natural 1", () => {
  const rules = subject("rules.js")
  const game = rules.setup(firstRoll(1), "Campaign")
  game.phase = game.state = "logistics"
  game.pieces = [{ id: "leader", name: "Krasnov", type: "leader", camp: "WHITE", status: "wounded", zone_id: "zone-036" }]
  rules.action(game, "WHITE", "next")
  assert.equal(game.pieces[0].status, "full")
  assert.ok(game.log.some(line => /Krasnov.*recover/i.test(line)))
})

test("campaign FAQ: republic unit outside home rolls individually; Khiva is exempt", () => {
  const rules = subject("rules.js")
  const game = rules.setup(firstRoll(1), "Campaign")
  game.phase = game.state = "logistics"
  game.pieces = [
    { id: "ukraine", name: "Ukraine corps", type: "corps", faction: "Ukraine", homeRegion: "Ukraine", region: "Central", zone_id: "zone-001" },
    { id: "khiva", name: "Khiva corps", type: "corps", faction: "Khiva", homeRegion: "Khiva", region: "Central", zone_id: "zone-001" }
  ]
  rules.action(game, "WHITE", "next")
  assert.equal(game.pieces.some(piece => piece.id === "ukraine"), false)
  assert.equal(game.pieces.some(piece => piece.id === "khiva"), true)
})

test("campaign FAQ: WHITE regional activation cap lifts only after link-up", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "action"
  game.active = "WHITE"
  game.hands.WHITE = ["action-white-03"]
  game.pieces = [
    { id: "north-a", type: "corps", side: "WHITE", zone_id: "zone-036" },
    { id: "north-b", type: "corps", side: "WHITE", zone_id: "zone-056" },
    { id: "south-a", type: "corps", side: "WHITE", zone_id: "zone-244" },
    { id: "south-b", type: "corps", side: "WHITE", zone_id: "zone-247" }
  ]
  game.regionByZone = { "zone-036": "North", "zone-056": "North", "zone-244": "South", "zone-247": "South" }
  rules.action(game, "WHITE", "ops", "action-white-03")
  rules.action(game, "WHITE", "activate_move", "zone-036")
  rules.action(game, "WHITE", "activate_move", "zone-056")
  rules.action(game, "WHITE", "activate_move", "zone-244")
  assert.equal(rules.view(game, "WHITE").actions.activate_move.includes("zone-247"), false)
  game.whiteLinkedUp = true
  assert.equal(rules.view(game, "WHITE").actions.activate_move.includes("zone-247"), true)
})

test("campaign FAQ: Polish peace relocates forces and permanently closes its regions", () => {
  const victory = subject("lib/victory.js")
  const game = subject("rules.js").setup(14327, "Campaign")
  game.politics.polandOutsideVCs = ["a", "b"]
  game.politics.polishControlledVCs = ["a", "b"]
  game.pieces = [{ id: "unit", name: "RED Army", side: "RED", camp: "RED", region: "Poland", zone_id: "zone-002", type: "army" }]
  game.control["zone-001"] = "RED"
  game.control["zone-002"] = "RED"
  const peace = victory.resolvePolishPeace(game, { trigger: "WHITE_AC46", die: 1 })
  assert.equal(peace.peace, true)
  assert.equal(game.pieces[0].zone_id, "zone-001")
  assert.equal(game.politics.polishPeace.closedRegions.includes("Poland"), true)
  assert.equal(subject("lib/map.js").isLegalStep({ from: "zone-001", to: "zone-002", closedRegions: game.politics.polishPeace.closedRegions, regionByZone: { "zone-002": "Poland" } }), false)
})

test("campaign option: no_in_fighting suppresses a card that would start in-fighting", () => {
  const game = subject("rules.js").setup(14327, "Campaign", { no_in_fighting: true })
  game.inFighting = { RED: { active: false }, WHITE: { active: false } }
  subject("lib/action-events.js").getActionEvent("action-red-12").apply(game, {})
  assert.equal(game.inFighting.WHITE.startsTurn, undefined)
})

test("campaign option: no_special_actions removes special actions from RTT while the default offers them", () => {
  const rules = subject("rules.js")
  const normal = rules.setup(14327, "Campaign")
  const disabled = rules.setup(14327, "Campaign", { no_special_actions: true })
  for (const game of [normal, disabled]) {
    game.phase = game.state = "action"
    game.active = "RED"
  }
  assert.ok(rules.view(normal, "RED").actions.special?.length)
  assert.equal(rules.view(disabled, "RED").actions.special, undefined)
})

test("campaign option: optional setup applies seeded losses, and leader-card deck has 44 identities", () => {
  const rules = subject("rules.js")
  const ordinary = rules.setup(14327, "Campaign")
  const optional = rules.setup(14327, "Campaign", { optional_setup: true, leader_cards: true })
  assert.equal(ordinary.leaderDeck?.length || 0, 0)
  assert.equal(optional.leaderDeck.length, 44)
  assert.ok(optional.optionalSetup.losses.length > 0)
  assert.ok(optional.pieces.some(piece => piece.status === "reduced" || piece.status === "eliminated"))
  assert.deepEqual(optional, rules.setup(14327, "Campaign", { optional_setup: true, leader_cards: true }))
})

test("campaign options: RS modifiers and spending order change the actual Logistics budget", () => {
  const logistics = subject("lib/logistics.js")
  const base = { RED: 5, WHITE: 5 }
  const state = { homeRegionsWithoutVC: { RED: 2, WHITE: 0 }, enemyHomeVCs: { RED: 1, WHITE: 0 } }
  assert.deepEqual(logistics.optionReplacementBudget(base, state, {}), base)
  assert.deepEqual(logistics.optionReplacementBudget(base, state, { home_region_rs_loss: true, enemy_home_region_rs_bonus: true }), { RED: 4, WHITE: 5 })
  assert.deepEqual(logistics.replacementSpendOrder({ white_spends_rs_first: true }), ["WHITE", "RED"])
  assert.deepEqual(logistics.replacementSpendOrder({ white_spends_rs_first: false }), ["RED", "WHITE"])
})

test("campaign options: political modes produce distinct PC draw counts and IP limit is enforced", () => {
  const politics = subject("lib/politics.js")
  assert.notDeepEqual(politics.politicalDrawPlan({ mode: "standard", redCV: 4, whiteCV: 3 }),
    politics.politicalDrawPlan({ mode: "rulebook_random_1_to_3", redCV: 4, whiteCV: 3 }))
  assert.notDeepEqual(politics.politicalDrawPlan({ mode: "rulebook_random_1_to_3", redCV: 4, whiteCV: 3 }),
    politics.politicalDrawPlan({ mode: "supplement_random_3", redCV: 4, whiteCV: 3 }))
  assert.equal(politics.canSpendIP({ faction: "Ukraine", amount: 3, options: { vinny_ip_limit: true } }), false)
  assert.equal(politics.canSpendIP({ faction: "Ukraine", amount: 1, options: { vinny_ip_limit: true } }), true)
})

test("campaign optional random politics deals one fewer AC and uses the supplied 1d6 count", () => {
  const rules = subject("rules.js")
  const normal = rules.setup(14327, "Campaign")
  const optional = rules.setup(14327, "Campaign", { political_mode: "rulebook_random_1_to_3" })
  rules.action(normal, "WHITE", "next")
  rules.action(optional, "WHITE", "next")
  assert.equal(optional.hands.WHITE.length, normal.hands.WHITE.length - 1)
  assert.equal(rules.view(optional, "WHITE").actions.bid.includes("action-white-54"), false)
  assert.equal(rules.view(optional, "WHITE").actions.bid.includes("action-white-55"), false)
  const politics = subject("lib/politics.js")
  assert.equal(politics.politicalDrawPlan({ mode: "rulebook_random_1_to_3", redCV: 0, whiteCV: 0, die: 1 }).count, 1)
  assert.equal(politics.politicalDrawPlan({ mode: "rulebook_random_1_to_3", redCV: 0, whiteCV: 0, die: 6 }).count, 3)
})

test("campaign options: strict in-fighting, White Tide and Makhno conquest alter their named systems", () => {
  const factions = subject("lib/factions.js")
  const combat = subject("lib/combat.js")
  assert.equal(factions.canViolateInFighting({ strict_in_fighting: true }), false)
  assert.equal(combat.whiteTideModifier({ white_tide: true, side: "WHITE", qualifying: true }), 1)
  assert.equal(combat.whiteTideModifier({ white_tide: false, side: "WHITE", qualifying: true }), 0)
  assert.equal(factions.resolveMakhnoConquest({ makhno_goes_green: true }).control, "GREEN")
})

test("campaign FAQ: Finnish troops cannot use a confirmed Road 2 in RTT operations", () => {
  const rules = subject("rules.js")
  const game = rules.setup(14327, "Campaign")
  game.phase = game.state = "action"
  game.active = "WHITE"
  game.hands.WHITE = ["action-white-03"]
  game.pieces = [{ id: "finn", name: "Finnish corps", type: "corps", side: "WHITE", faction: "Finland", zone_id: "zone-285", steps: 1, supplied: true }]
  game.control["zone-285"] = game.control["zone-286"] = "WHITE"
  rules.action(game, "WHITE", "ops", "action-white-03")
  rules.action(game, "WHITE", "activate_move", "zone-285")
  rules.action(game, "WHITE", "end_activation")
  assert.equal(rules.view(game, "WHITE").actions.move.includes("finn|zone-286"), false)
})

test("campaign supply: attrition supply saves the unit but retains out-of-supply penalties", () => {
  const logistics = subject("lib/logistics.js")
  const graph = { sources: ["zone-001"], confirmedEdges: [["zone-001", "zone-002"]], limitedEdges: [] }
  const unit = { id: "isolated", zone_id: "zone-036", side: "RED", attritionSupply: true }
  const result = logistics.resolveCampaignSupply(graph, [unit])
  assert.equal(result.units[0].status, "out")
  assert.equal(result.units[0].eliminated, false)
  assert.equal(result.units[0].activationPenalty, true)
  assert.equal(result.units[0].combatPenalty, true)
})
