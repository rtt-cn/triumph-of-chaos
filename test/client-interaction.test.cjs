"use strict"
const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")
const rules = require("../rules.js")
const data = require("../data.js")
function client() {
  const context = vm.createContext({ data, layout: require("../layout.js"), counterArt: require("../counter-art.js"),
    view: rules.view(rules.setup(14327, "Campaign"), "WHITE") })
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../play.js"), "utf8"), context)
  return context
}
test("interaction: solo turn shortcut requires both seats owned by the same participating account", () => {
  const c = client()
  const seats = [{role: "RED", user_name: "Vivi"}, {role: "WHITE", user_name: "Vivi"}]
  assert.equal(c.tocSoloTurnTarget(seats, "WHITE", "RED", "play"), "RED")
  assert.equal(c.tocSoloTurnTarget(seats, "RED", "RED", "play"), "RED")
  assert.equal(c.tocSoloTurnTarget(seats, "Observer", "RED", "play"), null)
  assert.equal(c.tocSoloTurnTarget(seats, "WHITE", "RED", "replay"), null)
  assert.equal(c.tocSoloTurnTarget(seats, "WHITE", "None", "play"), null)
  assert.equal(c.tocSoloTurnTarget(seats, "WHITE", "Both", "play"), null)
  assert.equal(c.tocSoloTurnTarget(null, "WHITE", "RED", "play"), null)
  assert.equal(c.tocSoloTurnTarget([{role: "RED"}, {role: "WHITE"}], "WHITE", "RED", "play"), null)
  assert.equal(c.tocSoloTurnTarget([seats[0], {role: "WHITE", user_name: "Friend"}], "WHITE", "RED", "play"), null)
})
test("interaction: prompts explain preparation, bidding, action cards and OPS without changing state", () => {
  let game = rules.setup(14327, "Campaign")
  assert.match(rules.view(game, game.active).prompt, /Continue|继续/)
  game = rules.action(game, game.active, "next")
  assert.match(rules.view(game, game.active).prompt, /action card|行动牌/)
  assert.match(rules.view(game, game.active).prompt, /RED/)
  const saved = JSON.stringify(game)
  const observer = rules.view(game, "Observer")
  assert.match(observer.prompt, /Waiting|等待/)
  assert.equal(observer.actions, undefined)
  assert.equal(JSON.stringify(game), saved)
  for (let i = 0; i < 40 && game.phase !== "action"; ++i) {
    const actions = rules.view(game, game.active).actions
    const verb = Object.keys(actions).find(k => Array.isArray(actions[k]) ? actions[k].length : actions[k] === 1)
    game = rules.action(game, game.active, verb, Array.isArray(actions[verb]) ? actions[verb][0] : undefined)
  }
  assert.equal(game.phase, "action")
  assert.match(rules.view(game, game.active).prompt, /action card|行动牌/)
  game = rules.action(game, game.active, "ops", rules.view(game, game.active).actions.ops[0])
  assert.match(rules.view(game, game.active).prompt, /activate|激活/)
  assert.match(rules.view(game, game.active).prompt, /CV/)
})
test("interaction: old text logs link card codes, units and both movement locations", () => {
  const c = client()
  assert.equal(typeof c.on_log, "function")
  const piece = c.view.pieces.find(p => p.zone_id && data.spaces.some(s => s.id === p.zone_id))
  const from = data.spaces.find(s => s.id === piece.zone_id), to = data.spaces.find(s => s.id !== piece.zone_id)
  const tokens = c.tocLogTokens(`WHITE moved ${piece.name} from ${from.printed_number} ${from.name} to ${to.printed_number} ${to.name}.`)
  assert.ok(tokens.some(t => t.kind === "piece" && t.id === piece.name))
  assert.deepEqual(Array.from(tokens.filter(t => t.kind === "space"), t => t.id), [from.id, to.id])
  const cards = c.tocLogTokens("WHITE played W01 as an event. Discarded PC 10.").filter(t => t.kind === "card")
  assert.equal(cards.length, 2)
  assert.equal(cards[0].id, "action-white-01")
  assert.ok(cards[0].text.includes(data.cardFaces.find(x => x.id === cards[0].id).title))
  assert.equal(cards[1].id, data.cardFaces.find(x => x.category === "political" && x.number === 10).id)
})
test("interaction: hidden bids remain anonymous and arbitrary log text stays plain", () => {
  const c = client()
  assert.equal(c.tocLogTokens("WHITE committed an AC to the RED political box.").filter(x => x.kind === "card").length, 0)
  const text = '<img src=x onerror="alert(1)"> RW031 PC1000'
  assert.equal(c.tocLogTokens(text).map(t => t.text).join(""), text)
})
test("interaction: preview stays near the pointer and inside viewport at all four edges", () => {
  const c = client()
  for (const [x,y] of [[10,10],[990,10],[10,790],[990,790],[500,400]]) {
    const p = c.tocPreviewPosition(x,y,300,420,1000,800)
    assert.ok(p.left >= 0 && p.top >= 0 && p.left + 300 <= 1000 && p.top + 420 <= 800)
    assert.ok(!(x > p.left && x < p.left+300 && y > p.top && y < p.top+420))
  }
  assert.ok(c.tocPreviewPosition(500,400,300,420,1000,800).left > 500)
  assert.ok(c.tocPreviewPosition(990,790,300,420,1000,800).left < 990-300)
})
