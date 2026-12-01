"use strict"
const test = require("node:test")
const { assert, subject, fixture } = require("./support/contract.cjs")

test("RTT: rules module exports server protocol and Campaign scenario", () => {
  const rules = subject("rules.js")
  assert.deepEqual(rules.roles, ["RED", "WHITE"])
  assert.ok(rules.scenarios.includes("Campaign"))
  for (const method of ["setup", "view", "action"]) assert.equal(typeof rules[method], "function")
})

test("RTT: setup returns serializable seeded state with FAQ opening resources", () => {
  const rules = subject("rules.js")
  const state = rules.setup(14327, "Campaign", {})
  assert.equal(state.seed, 14327)
  assert.equal(state.turn, 1)
  assert.equal(state.resources.RED, 8)
  assert.equal(state.resources.WHITE, 7)
  assert.ok(["RED", "WHITE"].includes(state.active))
  assert.equal(state.result, null)
  assert.ok(Array.isArray(state.log) && Array.isArray(state.undo))
  assert.deepEqual(JSON.parse(JSON.stringify(state)), state)
})

test("RTT: active view gives legal action list; passive and observer views do not", () => {
  const rules = subject("rules.js")
  const state = rules.setup(14327, "Campaign", {})
  const active = rules.view(state, state.active)
  const passive = rules.view(state, state.active === "RED" ? "WHITE" : "RED")
  const observer = rules.view(state, "Observer")
  assert.ok(active.prompt && active.actions && Object.keys(active.actions).length)
  assert.equal(passive.actions, undefined)
  assert.equal(observer.actions, undefined)
})

test("RTT: hidden hand and political bids never leak to opponent or observer", () => {
  const rules = subject("rules.js")
  const state = fixture("base-state.json")
  state.politics.bids.RED.RED = "action-red-01"
  const red = rules.view(state, "RED")
  const white = JSON.stringify(rules.view(state, "WHITE"))
  const observer = JSON.stringify(rules.view(state, "Observer"))
  assert.ok(JSON.stringify(red).includes("action-red-01"))
  assert.ok(!white.includes("action-red-01"))
  assert.ok(!observer.includes("action-red-01"))
  assert.ok(!observer.includes("action-white-01"))
})

test("RTT: illegal action or wrong actor is rejected without state mutation", () => {
  const rules = subject("rules.js")
  const state = rules.setup(14327, "Campaign", {})
  const before = structuredClone(state)
  assert.throws(() => rules.action(state, "Observer", "forged_action", "zone-001"))
  assert.deepEqual(state, before)
  assert.throws(() => rules.action(state, state.active, "forged_action", "zone-001"))
  assert.deepEqual(state, before)
})

test("RTT: every advertised action can be submitted with one legal argument", () => {
  const rules = subject("rules.js")
  const state = rules.setup(14327, "Campaign", {})
  const actions = rules.view(state, state.active).actions
  const [verb, values] = Object.entries(actions).find(([, v]) => Array.isArray(v) ? v.length > 0 : v === 1)
  const arg = Array.isArray(values) ? values[0] : undefined
  const after = rules.action(state, state.active, verb, arg)
  assert.ok(after && after.log && after.active)
})

test("RTT: JSON refresh and reconnect reproduce the same role-filtered view", () => {
  const rules = subject("rules.js")
  const state = rules.setup(512, "Campaign", { white_tide: true })
  const restored = JSON.parse(JSON.stringify(state))
  assert.deepEqual(rules.view(restored, "RED"), rules.view(state, "RED"))
  assert.deepEqual(restored.options, state.options)
})

test("RTT: same seed and same legal action produce identical state and log", () => {
  const rules = subject("rules.js")
  for (const seed of [1, 14327, 987654]) {
    const a = rules.setup(seed, "Campaign", {})
    const b = rules.setup(seed, "Campaign", {})
    assert.deepEqual(a, b)
    const [verb, values] = Object.entries(rules.view(a, a.active).actions).find(([, v]) => Array.isArray(v) ? v.length > 0 : v === 1)
    const arg = Array.isArray(values) ? values[0] : undefined
    assert.deepEqual(rules.action(a, a.active, verb, arg), rules.action(b, b.active, verb, arg))
  }
})
