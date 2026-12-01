"use strict"
const fs = require("node:fs")
const path = require("node:path")
const root = path.resolve(__dirname, "..")
const { zoneAt } = require("../lib/map.js")
const data = require("../data.js")

function parseCsv(text) {
  const rows = []
  let row = [], field = "", quote = false
  for (const char of text.replace(/^\uFEFF/, "")) {
    if (char === '"') quote = !quote
    else if (char === "," && !quote) { row.push(field); field = "" }
    else if (char === "\n" && !quote) { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = "" }
    else field += char
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  const headings = rows.shift()
  return rows.filter(row => row.length > 1).map(row => Object.fromEntries(headings.map((key, i) => [key, row[i] || ""])))
}
function readCsv(relative) { return parseCsv(fs.readFileSync(path.join(root, relative), "utf8")) }
const inventory = readCsv("data/vassal-saves/inventory.csv")
const slots = new Map(readCsv("csv/pieces.csv").map(piece => [piece.id, piece]))

function closestZone(x, y) {
  const exact = zoneAt(x, y)
  if (exact) return exact
  let nearest = null, distance = Infinity
  for (const space of data.spaces) {
    const d = Math.hypot(space.x - x, space.y - y)
    if (d < distance) { nearest = space.id; distance = d }
  }
  return distance <= 130 ? nearest : null
}
function readSave(item) {
  const text = fs.readFileSync(path.join(root, item.decoded), "utf8")
  const records = [], pieces = new Map(), stacks = []
  let offset = 0
  for (const command of text.split("\x1b")) {
    const id = command.match(/^\+\/([^/]+)\//)?.[1] || null
    const type = command.match(/^\+\/[^/]+\/([^;/\t]+)/)?.[1] || command.split("\t", 1)[0].split(" ", 1)[0]
    records.push({ source_offset: offset, length: command.length, id, type })
    if (id && type === "stack") {
      const match = command.match(/^\+\/[^/]+\/stack\/([^;]+);(-?\d+);(-?\d+)(?:;(.*))?/s)
      if (match) stacks.push({ stack_id: id, board: match[1], x: Number(match[2]), y: Number(match[3]), members: (match[4] || "").replace(/\\+$/, "").split(";").filter(Boolean), source_offset: offset })
    } else if (id) {
      const slotId = command.match(/;(\d+)\\*$/)?.[1]
      const image = command.match(/\tpiece;;;([^;]+\.png)/)?.[1] || command.match(/(?:^|;)\s*([^;\\\t]+\.png)/)?.[1]
      const slot = slots.get(slotId)
      if (slotId && image) pieces.set(id, { instance_id: id, slot_id: slotId, image, name: slot?.vassal_name || null, source_offset: offset })
    }
    offset += command.length + 1
  }
  return { source: item.source, source_sha256: item.source_sha256, records, pieces, stacks }
}
function parseAll(campaignName = "Campaign Setup v4.vsav") {
  const saves = inventory.map(readSave)
  const selected = saves.find(save => save.source.endsWith(`/${campaignName}`))
  if (!selected) throw new Error(`No save: ${campaignName}`)
  const mapStacks = selected.stacks.filter(stack => stack.board === "ToC" && stack.members.length > 0)
  const pieces = []
  const sourceConflicts = []
  for (const stack of mapStacks) {
    for (const id of stack.members) {
      const piece = selected.pieces.get(id)
      if (!piece) { sourceConflicts.push({ type: "unmatched_instance", stack_id: stack.stack_id, instance_id: id, source_offset: stack.source_offset }); continue }
      if (!slots.has(piece.slot_id)) { sourceConflicts.push({ type: "unmatched_slot", instance_id: id, slot_id: piece.slot_id, source_offset: piece.source_offset }); continue }
      pieces.push({ ...piece, stack_id: stack.stack_id, x: stack.x, y: stack.y, zone_id: closestZone(stack.x, stack.y) })
    }
  }
  return {
    authority: { map: "paper_map", errata: "FAQ", vassal: "cross_check_only" },
    saves: saves.map(save => ({ source: save.source, source_sha256: save.source_sha256, records: save.records })),
    campaign: {
      source: selected.source, mapStacks, pieces, sourceConflicts,
      initialControl: { "zone-001": "RED", "zone-078": "RED", "zone-242": "WHITE" },
      initialForces: pieces,
      initialResources: { RED: 8, WHITE: 7 }
    }
  }
}
if (require.main === module) {
  const name = process.argv[process.argv.indexOf("--campaign") + 1] || "Campaign Setup v4.vsav"
  const result = parseAll(name)
  process.stdout.write(JSON.stringify(result))
}
module.exports = { parseAll, readSave }
