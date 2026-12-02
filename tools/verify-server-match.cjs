"use strict"
const fs = require("node:fs")
const path = require("node:path")
const crypto = require("node:crypto")
const { spawn } = require("node:child_process")

const root = path.resolve(__dirname, "..")
const serverRoot = path.resolve(root, "../server")
const Database = require(path.join(serverRoot, "node_modules/better-sqlite3"))
const WebSocket = require(path.join(serverRoot, "node_modules/ws"))
const { register } = require("./register-server-title.cjs")
const campaignMap = require("../lib/map.js")
const databasePath = path.join(root, "data", `server-match-${crypto.randomUUID()}.sqlite`)
const port = 22000 + crypto.randomInt(10000)
const base = `http://127.0.0.1:${port}`
const suffix = crypto.randomBytes(4).toString("hex")
const names = { WHITE: `ToCWhite_${suffix}`, RED: `ToCRed_${suffix}` }
const passwords = { WHITE: crypto.randomBytes(16).toString("base64url"), RED: crypto.randomBytes(16).toString("base64url") }
const serverLog = []
let child

function assert(condition, message) { if (!condition) throw new Error(message) }
function delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)) }
async function waitForServer() {
  for (let i = 0; i < 80; ++i) {
    if (child.exitCode !== null) throw new Error(`Server exited before ready: ${serverLog.slice(-20).join("")}`)
    try { const response = await fetch(`${base}/toc`); if (response.status < 500) return }
    catch (_error) { /* startup pending */ }
    await delay(200)
  }
  throw new Error(`Server did not start: ${serverLog.slice(-20).join("")}`)
}
async function post(url, fields, cookie) {
  const response = await fetch(`${base}${url}`, {
    method: "POST", redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded", ...(cookie ? { cookie } : {}) },
    body: new URLSearchParams(fields)
  })
  return { response, text: await response.text(), cookie: response.headers.getSetCookie().map(value => value.split(";")[0]).join("; ") }
}
function connect(role, gameId, cookie) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/play-socket?title=toc&game=${gameId}&role=${role}&seen=0&hash=0`, { headers: { cookie } })
    const feed = { role, ws, states: [], errors: [] }
    ws.on("message", data => {
      const [kind, payload, token] = JSON.parse(data)
      if (kind === "state") feed.states.push({ view: payload, cookie: token })
      if (kind === "error" || kind === "warning") feed.errors.push(payload)
    })
    ws.once("open", () => resolve(feed))
    ws.once("error", reject)
  })
}
async function waitState(feed, predicate, label) {
  for (let i = 0; i < 100; ++i) {
    const found = [...feed.states].reverse().find(item => predicate(item.view))
    if (found) return found
    if (feed.errors.length) throw new Error(`${feed.role} socket error: ${feed.errors.join("; ")}`)
    await delay(100)
  }
  const last = feed.states.at(-1)?.view
  throw new Error(`Timed out waiting for ${label}; last state: ${JSON.stringify(last && { active: last.active, phase: last.phase, actionRound: last.actionRound, politicalBidIndex: last.politicalBidIndex, errors: feed.errors })}`)
}
async function waitFreshState(feed, afterCount, predicate, label) {
  for (let i = 0; i < 100; i++) {
    const found = feed.states.slice(afterCount).find(item => predicate(item.view))
    if (found) return found
    if (feed.errors.length) throw new Error(`${feed.role} socket error: ${feed.errors.join("; ")}`)
    await delay(100)
  }
  throw new Error(`Timed out waiting for fresh ${label}`)
}
function send(feed, state, verb, argument = null) { feed.ws.send(JSON.stringify(["action", [verb, argument, state.cookie]])) }
async function finishEvent(feed, nextFeed, cardId, round) {
  const current = await waitState(feed, view => view.phase === "action" && view.actionRound === round &&
    view.actions?.event?.includes(cardId), `${feed.role} event action`)
  const previous = feed.states.length
  send(feed, current, "event", cardId)
  for (let i = 0; i < 100; i++) {
    const later = feed.states.slice(previous).find(state => state.view.actions?.event_choice?.length)
    if (later) { send(feed, later, "event_choice", later.view.actions.event_choice[0]); break }
    if (feed.states.slice(previous).some(state => state.view.active !== feed.role)) break
    if (feed.errors.length) throw new Error(feed.errors.join("; "))
    await delay(100)
  }
  return waitState(nextFeed, view => view.phase === "action" && view.active === nextFeed.role &&
    (view.actionRound > round || nextFeed.role !== feed.role), `${nextFeed.role} after event`)
}

async function main() {
  const db = new Database(databasePath)
  db.exec(fs.readFileSync(path.join(serverRoot, "schema.sql"), "utf8"))
  db.close()
  register(serverRoot, databasePath)
  child = spawn(process.execPath, ["server.js"], {
    cwd: serverRoot, windowsHide: true,
    env: { ...process.env, HTTP_HOST: "127.0.0.1", HTTP_PORT: String(port), DATABASE: databasePath, ALTCHA: "0", SITE_URL: base },
    stdio: ["ignore", "pipe", "pipe"]
  })
  child.stdout.on("data", chunk => serverLog.push(chunk.toString()))
  child.stderr.on("data", chunk => serverLog.push(chunk.toString()))
  await waitForServer()
  const accounts = {}
  for (const role of ["WHITE", "RED"]) {
    const result = await post("/signup", { username: names[role], mail: `${names[role]}@toc.invalid`, password: passwords[role] })
    assert(result.response.status === 302 && result.cookie, `${role} signup failed: ${result.response.status} ${result.text.slice(0, 200)}`)
    accounts[role] = result.cookie
  }
  const created = await post("/create/toc", { scenario: "Campaign", political_mode: "standard", is_private: "true" }, accounts.WHITE)
  assert(created.response.status === 302, `Game creation failed: ${created.text.slice(0, 300)}`)
  const gameId = Number(created.response.headers.get("location")?.match(/\/join\/(\d+)/)?.[1])
  assert(gameId > 0, "No game ID returned")
  for (const role of ["WHITE", "RED"]) {
    const joined = await post(`/api/join/${gameId}/${role}`, {}, accounts[role])
    assert(joined.text === "SUCCESS", `${role} join failed: ${joined.text}`)
  }
  const started = await post(`/api/start/${gameId}`, {}, accounts.WHITE)
  assert(started.text === "SUCCESS", `Start failed: ${started.text}`)
  const white = await connect("WHITE", gameId, accounts.WHITE)
  const red = await connect("RED", gameId, accounts.RED)
  const preparation = await waitState(white, view => view.phase === "preparation" && view.actions?.next === 1, "WHITE preparation")
  send(white, preparation, "next")
  const whiteBid = await waitState(white, view => view.phase === "politics" && Array.isArray(view.actions?.bid) && view.actions.bid.length > 0, "WHITE first political bid")
  send(white, whiteBid, "bid", whiteBid.view.actions.bid[0])
  const redBid = await waitState(red, view => view.phase === "politics" && Array.isArray(view.actions?.bid) && view.actions.bid.length > 0, "RED first political bid")
  send(red, redBid, "bid", redBid.view.actions.bid[0])
  for (let index = 2; index < 6; ++index) {
    const role = index % 2 === 0 ? "WHITE" : "RED"
    const feed = role === "WHITE" ? white : red
    const current = await waitState(feed, view => view.phase === "politics" && view.active === role &&
      view.politicalBidIndex === index && view.actions?.bid?.length > 0, `${role} political bid ${index + 1}`)
    send(feed, current, "bid", current.view.actions.bid[0])
  }
  let politicalState = await waitState(white, view => view.politicalBidIndex === 6 &&
    ["political_select", "political_choice", "action"].includes(view.phase), "political resolution")
  for (let i = 0; i < 100 && politicalState.view.phase !== "action"; i++) {
    const actor = politicalState.view.active
    const feed = actor === "WHITE" ? white : red
    const current = await waitState(feed, view => view.phase === politicalState.view.phase && view.active === actor &&
      (view.actions?.select_pc?.length || view.actions?.political_choice?.length || view.actions?.skip_choice === 1), `${actor} political choice`)
    const verb = current.view.actions.select_pc?.length ? "select_pc" : current.view.actions.political_choice?.length ? "political_choice" : "skip_choice"
    const before = white.states.length
    send(feed, current, verb, Array.isArray(current.view.actions[verb]) ? current.view.actions[verb][0] : null)
    politicalState = await waitFreshState(white, before, view => view.politicalBidIndex === 6 &&
      ["political_select", "political_choice", "action"].includes(view.phase), "political choice transition")
  }
  assert(politicalState.view.phase === "action", "Political choices did not resolve")
  const whiteAction = await waitState(white, view => view.phase === "action" && view.actionRound === 1 && view.actions?.event?.length > 0, "WHITE event action")
  await finishEvent(white, red, whiteAction.view.actions.event[0], 1)
  const redAction = await waitState(red, view => view.phase === "action" && view.actionRound === 1 && view.actions?.event?.length > 0, "RED event action")
  await finishEvent(red, white, redAction.view.actions.event[0], 1)
  const secondRound = await waitState(white, view => view.phase === "action" && view.actionRound === 2 && view.actions?.ops?.length > 0, "second action round")
  send(white, secondRound, "ops", secondRound.view.actions.ops[0])
  const activated = await waitState(white, view => view.phase === "action" && view.actionRound === 2 &&
    view.actionContext?.mode === "ops" && view.actions?.activate_move?.length > 0, "WHITE OPS activation")
  const moveFrom = activated.view.actions.activate_move.find(from =>
    activated.view.pieces.some(piece => piece.zone_id === from && (piece.side || piece.camp) === "WHITE" &&
      campaignMap.legalMoves({ from, faction: piece.faction }).some(move =>
        activated.view.control[move.to] === "WHITE" && !activated.view.pieces.some(other => other.zone_id === move.to && (other.side || other.camp) !== "WHITE"))))
  assert(moveFrom, "No legal WHITE movement activation was found on the deployed paper map")
  send(white, activated, "activate_move", moveFrom)
  const readyToMove = await waitState(white, view => view.actionContext?.moveZones?.includes(moveFrom) && view.actions?.end_activation === 1, "activation complete")
  send(white, readyToMove, "end_activation")
  const movement = await waitState(white, view => view.actionContext?.moveZones?.includes(moveFrom) && view.actions?.move?.length > 0, "WHITE legal movement")
  send(white, movement, "move", movement.view.actions.move[0])
  const moved = await waitState(white, view => view.log?.some(line => /WHITE moved/.test(line)) && view.actions?.end_movement === 1, "WHITE movement persisted")
  send(white, moved, "end_movement")
  const readyToFinish = await waitState(white, view => view.actionContext?.stage === "combat" && view.actions?.done === 1, "movement complete")
  send(white, readyToFinish, "done")
  const redSecond = await waitState(red, view => view.phase === "action" && view.actionRound === 2 && view.actions?.pass === 1, "RED second action")
  send(red, redSecond, "pass")
  await waitState(white, view => view.phase === "action" && view.actionRound === 3 && view.actions?.pass === 1, "third action round")
  white.ws.close(); red.ws.close()
  const inspect = new Database(databasePath, { readonly: true })
  const users = inspect.prepare("select name from users where name in (?,?)").all(names.WHITE, names.RED).map(row => row.name)
  const state = JSON.parse(inspect.prepare("select state from game_state where game_id=?").get(gameId).state)
  const replay = inspect.prepare("select role, action from game_replay where game_id=? order by replay_id").all(gameId)
  inspect.close()
  assert(users.length === 2, "Both accounts were not persisted")
  assert(state.politicalBidIndex === 6 && state.phase === "action" && state.actionRound === 3 && state.active === "WHITE", "Alternating bids, events and OPS movement were not persisted")
  assert(replay.some(row => row.role === "WHITE" && row.action === "bid"), "WHITE bid missing from replay")
  assert(replay.some(row => row.role === "RED" && row.action === "bid"), "RED bid missing from replay")
  assert(replay.some(row => row.role === "WHITE" && row.action === "event"), "WHITE event missing from replay")
  assert(replay.some(row => row.role === "RED" && row.action === "event"), "RED event missing from replay")
  assert(replay.some(row => row.role === "WHITE" && row.action === "ops"), "WHITE OPS missing from replay")
  assert(replay.some(row => row.role === "WHITE" && row.action === "move"), "WHITE movement missing from replay")
  assert(Object.keys(state.playedCards?.WHITE || {}).length && Object.keys(state.playedCards?.RED || {}).length,
    "Played event identities were not persisted")
  const report = { status: "passed", gameId, accounts: names, actions: replay.filter(row =>
    ["bid", "select_pc", "political_choice", "skip_choice", "event", "event_choice", "ops", "activate_move", "end_activation", "move", "end_movement", "done", "pass"].includes(row.action)),
    playedCards: state.playedCards, finalActive: state.active, finalPhase: state.phase, actionRound: state.actionRound, databasePath }
  fs.writeFileSync(path.join(root, "data/server-match-smoke.json"), JSON.stringify(report, null, 2) + "\n")
  process.stdout.write(JSON.stringify(report, null, 2) + "\n")
}

main().catch(error => { process.stderr.write(`${error.stack}\n${serverLog.slice(-20).join("")}\n`); process.exitCode = 1 }).finally(() => { if (child && child.exitCode === null) child.kill() })
