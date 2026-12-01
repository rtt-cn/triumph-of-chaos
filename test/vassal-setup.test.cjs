"use strict"
const test = require("node:test")
const fs = require("node:fs")
const path = require("node:path")
const { spawnSync } = require("node:child_process")
const { assert, root } = require("./support/contract.cjs")

function parsedSetup() {
  const parser = path.join(root, "tools/parse-vassal-setup.cjs")
  assert.ok(fs.existsSync(parser), "Implementation missing: tools/parse-vassal-setup.cjs")
  const result = spawnSync(process.execPath, [parser, "--json", "--all", "--campaign", "Campaign Setup v4.vsav"], { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 })
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout)
}

test("Vassal: all 14 decoded streams can be parsed into indexed records", () => {
  const setup = parsedSetup()
  assert.equal(setup.saves.length, 14)
  assert.ok(setup.saves.every(save => save.source_sha256 && save.records.length > 0))
  assert.ok(setup.saves.every(save => save.records.every(record => record.source_offset !== undefined)))
})

test("Vassal: campaign stacks join PieceSlot IDs and image identities", () => {
  const setup = parsedSetup()
  assert.equal(setup.campaign.mapStacks.length, 129)
  assert.ok(setup.campaign.pieces.length > 0)
  assert.ok(setup.campaign.pieces.every(piece => piece.slot_id && piece.image && piece.stack_id))
})

test("Vassal: stack positions map to stable zone IDs without treating save as map authority", () => {
  const setup = parsedSetup()
  assert.ok(setup.campaign.pieces.every(piece => piece.x !== undefined && piece.y !== undefined))
  assert.ok(setup.campaign.pieces.some(piece => /^zone-\d{3}$/.test(piece.zone_id)))
  assert.equal(setup.authority.map, "paper_map")
  assert.equal(setup.authority.errata, "FAQ")
})

test("Vassal: setup comparison reports conflicts instead of silently overwriting paper setup", () => {
  const setup = parsedSetup()
  assert.ok(Array.isArray(setup.campaign.sourceConflicts))
  assert.ok(setup.campaign.initialControl)
  assert.ok(setup.campaign.initialForces)
  assert.equal(setup.campaign.initialResources.RED, 8)
  assert.equal(setup.campaign.initialResources.WHITE, 7)
})
