"use strict"
const test = require("node:test")
const fs = require("node:fs")
const path = require("node:path")
const { assert, root, subject } = require("./support/contract.cjs")

function implementationFile(name) {
  const target = path.join(root, name)
  assert.ok(fs.existsSync(target), `Implementation missing: ${name}`)
  return fs.readFileSync(target, "utf8")
}

test("client: layout maps all 308 stable zones to paper-map anchors", () => {
  const layout = subject("layout.js")
  assert.deepEqual([layout.width, layout.height], [6675, 5175])
  assert.equal(Object.keys(layout.spaces).length, 308)
  for (const [id, anchor] of Object.entries(layout.spaces)) {
    assert.match(id, /^zone-\d{3}$/)
    assert.ok(anchor.x > 0 && anchor.x < layout.width && anchor.y > 0 && anchor.y < layout.height, id)
  }
  const coordinates = ({ x, y }) => [x, y]
  assert.deepEqual(coordinates(layout.spaces["zone-026"]), [3300, 972]) // Isakogorka
  assert.deepEqual(coordinates(layout.spaces["zone-273"]), [4524, 2929]) // Yershov
  for (const [alias, id] of Object.entries(layout.aliases))
    assert.deepEqual(coordinates(layout.spaces[alias]), coordinates(layout.spaces[id]))
})

test("client: play page loads graphical tracks and separate collapsible political and faction panels", () => {
  const html = implementationFile("play.html")
  for (const id of ["map", "pieces", "hand", "track-markers", "political-board", "faction-board"])
    assert.match(html, new RegExp(`id=["']${id}["']`), id)
  for (const id of ["political-panel", "faction-panel"])
    assert.match(html, new RegExp(`<details[^>]+id="${id}"[^>]*>\\s*<summary>`), id)
  assert.doesNotMatch(html, /\sid="(?:turn-status|political-boxes|fcm|pit|resources|victory)"/)
})

test("client: every paper opening unit has a packaged counter face", () => {
  const { opening, reinforcements, eventVariants } = subject("counter-art.js")
  const { pieces } = subject("rules.js").setup(14327, "Campaign")
  for (const piece of pieces)
    assert.ok(opening[piece.printedToken]?.[0], piece.printedToken)
  for (const [name, faces] of Object.entries({ ...opening, ...reinforcements, ...eventVariants }))
    for (const face of faces)
      assert.ok(fs.existsSync(path.join(root, "assets/counters", face)), `${name}: ${face}`)
  assert.deepEqual(opening["Lenin (backside – wounded)"], ["Red-L-Lenin.png", "Red-L-Lenin-F.png"])
})

test("client: PoG-compatible callbacks update view and send RTT actions", () => {
  const script = implementationFile("play.js")
  for (const name of ["on_init", "on_update", "send_action"])
    assert.match(script, new RegExp(`\\b${name}\\b`), name)
  assert.match(script, /actions/)
})

test("client: CSS includes responsive map, card and hidden-information panels", () => {
  const css = implementationFile("play.css")
  assert.match(css, /@media/)
  for (const token of ["map", "card", "aid-panel", "aid-board"])
    assert.match(css, new RegExp(token), token)
})

test("client: create page lists Campaign and every option, including political modes", () => {
  const html = implementationFile("create.html")
  assert.match(html, /Campaign/)
  for (const key of [
    "leader_cards", "optional_setup", "political_mode", "in_fighting",
    "no_special_actions", "white_tide", "home_region_rs_loss",
    "enemy_home_region_rs_bonus", "white_spends_rs_first", "vinny_ip_limit",
    "makhno_goes_green"
  ]) assert.match(html, new RegExp(key), key)
  const inFighting = html.match(/<select name="in_fighting">(.*?)<\/select>/s)?.[1] ?? ""
  assert.deepEqual([...inFighting.matchAll(/<option value="([^"]+)"/g)].map(match => match[1]), ["standard", "disabled", "strict"])
  assert.doesNotMatch(html, /name="(?:no_in_fighting|strict_in_fighting)"/)
})

test("client: title registration and required about page identify ToC", () => {
  const sql = implementationFile("title.sql")
  const about = implementationFile("about.html")
  assert.match(sql, /toc/i)
  assert.match(sql, /Triumph of Chaos/i)
  assert.match(about, /Triumph of Chaos/i)
})

test("client: deployable server title directory contains all required RTT files", () => {
  const target = path.resolve(root, "../server/public/toc")
  assert.ok(fs.existsSync(target), "Implementation missing: server/public/toc")
  for (const file of ["rules.js", "data.js", "counter-art.js", "play.html", "play.js", "play.css", "create.html", "about.html", "title.sql"])
    assert.ok(fs.existsSync(path.join(target, file)), file)
})
