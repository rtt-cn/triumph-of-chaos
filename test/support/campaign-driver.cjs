"use strict"
const { assert, subject } = require("./contract.cjs")

function pickAction(actions) {
  const entries = Object.entries(actions || {}).filter(([, value]) => Array.isArray(value) ? value.length > 0 : value === 1)
  assert.ok(entries.length, "The active player must have a legal action")
  const preferred = ["done", "next", "pass", "end_action", "end_phase", "confirm"]
  const rank = verb => preferred.includes(verb) ? preferred.indexOf(verb) : preferred.length
  entries.sort(([a], [b]) => rank(a) - rank(b))
  const [verb, values] = entries[0]
  return [verb, Array.isArray(values) ? values[0] : undefined]
}

function snapshot(game, phases) {
  return {
    number: game.turn,
    phases: [...phases],
    controlCount: Object.keys(game.control || {}).length,
    handCount: { RED: game.hands?.RED?.length ?? -1, WHITE: game.hands?.WHITE?.length ?? -1 },
    resourceLedger: game.resourceLedger,
    vpLedger: game.vpLedger,
    logLength: game.log?.length ?? 0
  }
}

function runCampaignTrace({ seed, scenario, options = {}, maxActions = 10000 }) {
  const rules = subject("rules.js")
  let game = rules.setup(seed, scenario, options)
  const initial = structuredClone(game)
  const turns = []
  let currentTurn = game.turn
  let phases = new Set()
  for (let step = 0; step < maxActions && game.result === null; ++step) {
    phases.add(game.phase)
    const before = snapshot(game, phases)
    const current = game.active
    const view = rules.view(game, current)
    const [verb, argument] = pickAction(view.actions)
    game = rules.action(game, current, verb, argument)
    if (game.turn !== currentTurn) {
      turns.push(before)
      currentTurn = game.turn
      phases = new Set()
    }
  }
  if (game.result !== null) turns.push(snapshot(game, phases))
  assert.ok(game.result !== null, `Campaign did not finish in ${maxActions} legal actions`)
  return { initial, turns, final: game }
}

module.exports = { runCampaignTrace }
