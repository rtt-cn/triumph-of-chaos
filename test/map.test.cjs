"use strict"
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")

test("map: loads paper-map IDs and confirmed visual routes only", () => {
  const createMap = subject("lib/map.js", "createMap")
  const map = createMap()
  assert.equal(map.spaces.length, 308)
  assert.equal(map.edgeBetween("zone-001", "zone-002").type, "rail")
  assert.equal(map.edgeBetween("zone-002", "zone-036").type, "road1")
  assert.equal(map.edgeBetween("zone-285", "zone-286").type, "road2")
  assert.equal(map.edgeBetween("zone-003", "zone-005"), null)
})

test("map: every admitted route has a real paper-map evidence crop", () => {
  const createMap = subject("lib/map.js", "createMap")
  const fs = require("node:fs")
  const path = require("node:path")
  const map = createMap()
  for (const edge of map.edges) {
    assert.equal(edge.review_status, "confirmed_visual")
    assert.ok(fs.existsSync(path.resolve(__dirname, "..", edge.source_crop)), edge.source_crop)
  }
  assert.ok(map.edges.length >= 356)
})

test("map: unknown and second-pass inconclusive candidates grant no move", () => {
  const isLegalStep = subject("lib/map.js", "isLegalStep")
  assert.equal(isLegalStep({ from: "zone-003", to: "zone-005", side: "RED", turn: 1 }), false)
  assert.equal(isLegalStep({ from: "zone-067", to: "zone-001", side: "RED", turn: 1 }), false)
})

test("map: special arrow is not silently treated as rail or ordinary road", () => {
  const createMap = subject("lib/map.js", "createMap")
  const isLegalStep = subject("lib/map.js", "isLegalStep")
  assert.equal(createMap().edgeBetween("zone-001", "zone-003").type, "special_arrow")
  assert.equal(isLegalStep({ from: "zone-001", to: "zone-003", side: "RED", turn: 1 }), false)
})

test("map: lookup uses Vassal hit polygon for UI but returns stable paper-map ID", () => {
  const zoneAt = subject("lib/map.js", "zoneAt")
  assert.equal(zoneAt(1690, 1600), "zone-001")
})

test("map: zone IDs are primary keys even when printed numbers repeat", () => {
  const createMap = subject("lib/map.js", "createMap")
  const map = createMap()
  assert.equal(new Set(map.spaces.map(s => s.id)).size, 308)
  assert.ok(map.spaces.filter(s => String(s.printed_number) === "136").length > 1)
  assert.equal(map.spaces.find(s => s.id === "zone-251").printed_number, "333")
})

test("map: rail and both road grades retain distinct movement and SR properties", () => {
  const routeProfile = subject("lib/map.js", "routeProfile")
  assert.notDeepEqual(routeProfile("rail"), routeProfile("road1"))
  assert.notDeepEqual(routeProfile("road1"), routeProfile("road2"))
  assert.equal(routeProfile("rail").srAllowed, true)
})

test("map: Finnish movement ignores Road 2 without changing other factions", () => {
  const isLegalStep = subject("lib/map.js", "isLegalStep")
  const route = { from: "zone-285", to: "zone-286", type: "road2", turn: 1 }
  assert.equal(isLegalStep({ ...route, faction: "Finland", side: "WHITE" }), false)
  assert.equal(isLegalStep({ ...route, faction: "Russian", side: "WHITE" }), true)
})

test("map: neutral borders, terrain and paper-map control are checked before legal move", () => {
  const legalMoves = subject("lib/map.js", "legalMoves")
  const result = legalMoves({ from: "zone-001", side: "RED", turn: 1, neutralAccess: [] })
  assert.ok(result.every(move => move.edge.review_status === "confirmed_visual"))
  assert.ok(result.every(move => move.terrainCost >= 0 && move.controlAllowed === true))
})
