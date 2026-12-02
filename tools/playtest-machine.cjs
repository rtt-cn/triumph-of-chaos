"use strict"
const fs = require("node:fs")
const path = require("node:path")
const crypto = require("node:crypto")
const rules = require("../rules.js")
const data = require("../data.js")

const hash = value => crypto.createHash("sha256").update(JSON.stringify(value)).digest("hex")
const key = (verb, argument) => `${verb}|${argument === undefined ? "" : String(argument)}`
function utility(game, verb, argument) {
  const base = { retreat: 120, advance: 115, event_choice: 110, political_choice: 105, skip_choice: 0,
    attack: 100, move: 85, move_stack: 85, choose_attack_target: 100, confirm_attack: 100,
    select_move: 50, select_attacker: 60, end_unit: -10, end_move_space: -20, end_advance: -20,
    redeploy: 70, repair: 80, activate_combat: 63, activate_move: 62,
    bid: 40, event: 39, ops: 38, sr: 37, rs: 36, special: 30, pass: -50, next: 0, done: -100 }
  let score = base[verb] ?? 0
  const card = data.cardFaces.find(item => item.id === argument)
  if (card && ["bid", "event", "ops", "sr", "rs"].includes(verb)) score += (card.value || 0) * 2
  if (["move", "advance", "redeploy"].includes(verb) && argument) {
    const target = String(argument).split("|")[1]
    const marker = data.spaces.find(space => space.id === target)
    if (marker?.vc) score += 25
    if (game.control[target] && game.control[target] !== game.active) score += 10
  }
  if (verb === "attack" && argument) {
    const [from, to] = String(argument).split("|")
    const attacking = game.pieces.filter(piece => piece.zone_id === from && (piece.side || piece.camp) === game.active)
    const defending = game.pieces.filter(piece => piece.zone_id === to && (piece.side || piece.camp) !== game.active)
    score += attacking.reduce((sum, piece) => sum + (piece.strength || 1), 0) -
      defending.reduce((sum, piece) => sum + (piece.strength || 1), 0)
  }
  if (verb === "rs" && game.pieces.some(piece => (piece.side || piece.camp) === game.active && piece.status === "reduced")) score += 12
  return score
}
function choose(game, actions, seen = new Set()) {
  const candidates = []
  for (const [verb, allowed] of Object.entries(actions || {})) {
    if (verb === "undo" || verb === "cancel_attack") continue // Forward campaigns do not undo or cancel selections.
    if (verb === "move" && actions.select_move || verb === "attack" && actions.select_attacker) continue
    const argumentsList = Array.isArray(allowed) ? allowed : allowed === 1 ? [undefined] : []
    for (const argument of argumentsList) {
      if (verb === "select_move" && game.actionContext?.movingUnits?.includes(argument) ||
          verb === "select_attacker" && game.actionContext?.attackingUnits?.includes(argument)) continue
      const verbNovel = !seen.has(`verb:${verb}`)
      const actionNovel = !seen.has(key(verb, argument))
      const score = (verbNovel ? 1000000 : actionNovel ? 1000 : 0) + utility(game, verb, argument)
      candidates.push({ verb, argument, novel: verbNovel || actionNovel, score, coverageKey: key(verb, argument) })
    }
  }
  if (!candidates.length) throw new Error(`No legal action at turn ${game.turn}, ${game.phase}, ${game.active}`)
  candidates.sort((a, b) => b.score - a.score || a.coverageKey.localeCompare(b.coverageKey))
  return candidates[0]
}
function play({ seed = 14327, scenario = "Campaign", options = {}, maxActions = 20000, output } = {}) {
  const game = rules.setup(seed, scenario, options)
  const initial = structuredClone(game)
  const initialHash = hash(game)
  const seen = new Set()
  const actions = []
  for (let index = 0; index < maxActions && game.result === null; index++) {
    const current = game.active
    const view = rules.view(game, current)
    const selected = choose(game, view.actions, seen)
    const beforeHash = hash(game)
    const seedBefore = game.seed
    const logLength = game.log.length
    const before = { turn: game.turn, phase: game.phase, active: current, round: game.actionRound }
    rules.action(game, current, selected.verb, selected.argument)
    const afterHash = hash(game)
    actions.push({ index, ...before, verb: selected.verb, argument: selected.argument ?? null,
      coverageKey: selected.coverageKey, novel: selected.novel, policyScore: selected.score,
      beforeHash, afterHash, seedBefore, seedAfter: game.seed,
      after: { turn: game.turn, phase: game.phase, active: game.active, round: game.actionRound, result: game.result },
      logDelta: game.log.slice(logLength) })
    seen.add(`verb:${selected.verb}`)
    seen.add(selected.coverageKey)
  }
  if (game.result === null) throw new Error(`Playtest did not finish in ${maxActions} actions; turn ${game.turn}, ${game.phase}`)
  const trace = { schema: "toc-playtest-v1", seed, scenario, options, initial, initialHash, actions,
    coverage: [...seen].sort(), final: { turn: game.turn, result: game.result, active: game.active, phase: game.phase,
      vp: game.vp, vcMarkers: game.vcMarkers, seed: game.seed }, finalHash: hash(game), finalLog: game.log }
  if (output) {
    fs.mkdirSync(path.dirname(output), { recursive: true })
    fs.writeFileSync(output, JSON.stringify(trace, null, 2) + "\n")
  }
  return trace
}
function replay(trace) {
  const game = rules.setup(trace.seed, trace.scenario, trace.options)
  if (hash(game) !== trace.initialHash) throw new Error("Initial state hash mismatch")
  for (const step of trace.actions) {
    if (hash(game) !== step.beforeHash) throw new Error(`Before-state mismatch at action ${step.index}`)
    const legal = rules.view(game, game.active).actions?.[step.verb]
    if (legal === undefined || Array.isArray(legal) && !legal.includes(step.argument))
      throw new Error(`Replay action no longer legal at action ${step.index}`)
    rules.action(game, game.active, step.verb, step.argument)
    if (hash(game) !== step.afterHash) throw new Error(`After-state mismatch at action ${step.index}`)
  }
  if (hash(game) !== trace.finalHash) throw new Error("Final state hash mismatch")
  return { finalHash: hash(game), turn: game.turn, result: game.result, actions: trace.actions.length }
}
module.exports = { choose, play, replay }
if (require.main === module) {
  const replayArg = process.argv.find(value => value.startsWith("--replay="))
  if (replayArg) {
    const file = path.resolve(replayArg.slice(9))
    process.stdout.write(JSON.stringify({ file, ...replay(JSON.parse(fs.readFileSync(file, "utf8"))) }, null, 2) + "\n")
    process.exit(0)
  }
  const seedArg = process.argv.find(value => value.startsWith("--seed="))
  const outputArg = process.argv.find(value => value.startsWith("--out="))
  const seed = seedArg ? Number(seedArg.slice(7)) : 14327
  const output = outputArg ? path.resolve(outputArg.slice(6)) : path.resolve(__dirname, "../data/playtest-traces/campaign-14327.json")
  const trace = play({ seed, output })
  const verification = replay(trace)
  process.stdout.write(JSON.stringify({ output, ...trace.final, actions: trace.actions.length,
    verbs: trace.coverage.filter(item => item.startsWith("verb:")), replay: verification }, null, 2) + "\n")
}
