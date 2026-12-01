"use strict"
const test = require("node:test")
const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { assert, subject } = require("./support/contract.cjs")

test("playtest policy prefers a never-executed action type before strategic tie-breaking", () => {
  const machine = subject("tools/playtest-machine.cjs")
  const game = subject("rules.js").setup(14327, "Campaign")
  game.phase = game.state = "action"
  game.active = "RED"
  game.hands.RED = ["action-red-10"]
  const actions = { event: ["action-red-10"], ops: ["action-red-10"], pass: 1 }
  const choice = machine.choose(game, actions, new Set(["verb:event", "event|action-red-10", "verb:pass"]))
  assert.equal(choice.verb, "ops")
  assert.equal(choice.novel, true)
})

test("playtest policy prefers the stronger attack when novelty is equal", () => {
  const machine = subject("tools/playtest-machine.cjs")
  const game = subject("rules.js").setup(14327, "Campaign")
  game.active = "RED"
  game.pieces = [
    { side: "RED", zone_id: "zone-002", strength: 9 }, { side: "WHITE", zone_id: "zone-036", strength: 1 },
    { side: "RED", zone_id: "zone-001", strength: 1 }, { side: "WHITE", zone_id: "zone-004", strength: 9 }
  ]
  const selected = machine.choose(game, { attack: ["zone-001|zone-004", "zone-002|zone-036"] }, new Set(["verb:attack"]))
  assert.equal(selected.argument, "zone-002|zone-036")
})

test("playtest machine completes a 16-turn game with action diversity and replayable per-step hashes", () => {
  const machine = subject("tools/playtest-machine.cjs")
  const file = path.join(os.tmpdir(), `toc-playtest-${process.pid}.json`)
  try {
    const trace = machine.play({ seed: 14327, maxActions: 20000, output: file })
    assert.equal(trace.final.turn, 16)
    assert.ok(["RED", "WHITE"].includes(trace.final.result))
    assert.ok(trace.actions.length > 100)
    assert.ok(trace.actions.some(step => step.verb === "ops"))
    assert.ok(trace.actions.some(step => step.verb === "event"))
    assert.ok(trace.actions.some(step => step.verb === "sr"))
    assert.ok(trace.actions.some(step => step.verb === "rs"))
    assert.ok(trace.actions.every((step, index) => step.index === index && step.beforeHash && step.afterHash && step.seedBefore > 0 && step.seedAfter > 0))
    assert.deepEqual([...new Set(trace.actions.map(step => step.turn))], Array.from({ length: 16 }, (_, index) => index + 1))
    assert.deepEqual([...new Set(trace.actions.map(step => step.active))].sort(), ["RED", "WHITE"])
    assert.deepEqual([...trace.initial.log, ...trace.actions.flatMap(step => step.logDelta)], trace.finalLog)
    assert.equal(machine.replay(trace).finalHash, trace.finalHash)
    assert.deepEqual(JSON.parse(fs.readFileSync(file, "utf8")), trace)
  } finally { if (fs.existsSync(file)) fs.unlinkSync(file) }
})

test("playtest policy and complete trace are deterministic for the same seed and options", () => {
  const machine = subject("tools/playtest-machine.cjs")
  const a = machine.play({ seed: 8128, maxActions: 20000 })
  const b = machine.play({ seed: 8128, maxActions: 20000 })
  assert.deepEqual(a, b)
})

test("committed full-game golden trace replays every legal action without a hash divergence", () => {
  const machine = subject("tools/playtest-machine.cjs")
  const file = path.resolve(__dirname, "../data/playtest-traces/campaign-14327.json")
  const trace = JSON.parse(fs.readFileSync(file, "utf8"))
  assert.equal(machine.replay(trace).actions, trace.actions.length)
  assert.equal(trace.final.turn, 16)
})
