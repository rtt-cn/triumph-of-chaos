"use strict"
const fs = require("node:fs")
const path = require("node:path")
const root = path.resolve(__dirname, "..")

function parseCsv(text) {
  text = text.replace(/^\uFEFF/, "")
  const rows = []
  let row = [], field = "", quoted = false
  for (let i = 0; i < text.length; ++i) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; ++i }
      else if (char === '"') quoted = false
      else field += char
    } else if (char === '"') quoted = true
    else if (char === ",") { row.push(field); field = "" }
    else if (char === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = "" }
    else field += char
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  const header = rows.shift()
  return rows.filter(row => row.some(Boolean)).map(row => Object.fromEntries(header.map((key, index) => [key, row[index] ?? ""])))
}
function csv(relative) { return parseCsv(fs.readFileSync(path.join(root, relative), "utf8")) }

const rawSpaces = csv("csv/map_regions.csv")
const rawEdges = csv("csv/edges.csv")
const rawCards = csv("csv/cards.csv")
const rawPieces = csv("csv/pieces.csv")
const paperSetup = JSON.parse(fs.readFileSync(path.join(root, "data/paper-campaign-setup.json"), "utf8"))
const verifiedCards = JSON.parse(fs.readFileSync(path.join(root, "data/verified-cards.json"), "utf8"))
const verifiedLeaders = JSON.parse(fs.readFileSync(path.join(root, "data/verified-leaders.json"), "utf8"))
const verifiedActionValues = JSON.parse(fs.readFileSync(path.join(root, "data/verified-action-values.json"), "utf8"))
const verifiedActionEvents = JSON.parse(fs.readFileSync(path.join(root, "data/verified-action-events.json"), "utf8"))
const cardFaceAcceptance = JSON.parse(fs.readFileSync(path.join(root, "data/card-face-acceptance.json"), "utf8"))
const mapAuthority = JSON.parse(fs.readFileSync(path.join(root, "data/map-authority.json"), "utf8"))
const factionNames = new Set(require("../lib/factions.js").FACTIONS.map(faction => faction.id))
function parseIpLine(line) {
  return line.split(";").map(text => text.trim()).filter(Boolean).map(text => {
    const match = text.match(/^(.+?)\s+([1-9])([RW])$/)
    if (!match || !factionNames.has(match[1])) throw new Error(`Invalid verified political IP: ${text}`)
    return { faction: match[1], side: match[3] === "R" ? "RED" : "WHITE", ip: Number(match[2]) }
  })
}
const zones = csv("data/vassal_zones.csv")
const zoneByName = new Map(zones.map(zone => [zone.name, zone]))

const spaces = rawSpaces.map(space => {
  const zone = zoneByName.get(`${space.kind === "box" ? "Box" : "Space"} ${space.printed_number} ${space.name}`)
  return {
    id: space.id, printed_number: space.printed_number, name: space.name, kind: space.kind,
    x: Number(space.x), y: Number(space.y), polygon: zone ? JSON.parse(zone.polygon) : null,
    terrain_candidate: space.terrain_candidate, terrain_status: space.terrain_status,
    zone_crop: space.zone_crop, map_source: space.source_tile,
    rule_refs: [], vc: ["zone-152", "zone-146"].includes(space.id) ? "UKRAINE" : null,
    vc_source: ["zone-152", "zone-146"].includes(space.id) ? space.zone_crop : null,
    rc: space.printed_number === "817" && space.name === "Tula" ? 1 : null,
    supply_source: mapAuthority.supplySources[space.id]?.side || null,
    supply_source_ref: mapAuthority.supplySources[space.id]?.source_ref || null,
    port: null, region: null
  }
})
const edges = rawEdges.filter(edge => edge.review_status === "confirmed_visual").map(edge => ({
  from: edge.a, to: edge.b, type: edge.type, movement_conditions: edge.movement_conditions,
  sr_allowed: edge.sr_allowed || null, source_crop: edge.source_crop, review_status: edge.review_status
}))
const cardFaces = rawCards.map(card => ({
  id: card.id, category: card.category, side: card.side ? card.side.toUpperCase() : null,
  number: card.number ? Number(card.number) : null,
  era: card.era ? Number(card.era) : card.category === "action" && Number(card.number) <= 53
    ? Number(card.number) <= 15 ? 1918 : Number(card.number) <= 44 ? 1919 : 1920 : null,
  value: card.value ? Number(card.value) : null, title: card.title || null,
  event_effect: card.event_effect || null, prerequisites: card.prerequisites || null,
  remove_after_event: card.remove_after_event === "true", image: card.image,
  ocr_candidate: card.ocr_candidate, review_status: card.review_status,
  errata_refs: card.errata_refs || "", source_ref: card.image
}))
for (const card of cardFaces) if (verifiedCards[card.id]) {
  const verified = verifiedCards[card.id]
  Object.assign(card, verified, verified.ip_line ? { influence: parseIpLine(verified.ip_line) } : {})
}
for (const card of cardFaces) if (verifiedLeaders[card.id])
  Object.assign(card, verifiedLeaders[card.id])
for (const card of cardFaces) if (verifiedActionValues[card.id])
  Object.assign(card, verifiedActionValues[card.id])
for (const card of cardFaces) if (verifiedActionEvents[card.id])
  Object.assign(card, verifiedActionEvents[card.id])
if (cardFaceAcceptance.decision !== "approved_by_user" || cardFaceAcceptance.scope !== "all_221_card_faces")
  throw new Error("Card-face acceptance decision changed; review required")
for (const card of cardFaces) {
  card.face_acceptance = "approved_by_user"
  if (card.category === "action") {
    card.review_status = "verified"
    card.transcription_basis = verifiedActionEvents[card.id] ? "image_checked_event" : "user_approved_ocr_semantics"
  }
}
const pieces = rawPieces.map(piece => ({
  id: piece.id, name: piece.vassal_name, camp: piece.camp || null, faction: piece.faction || null,
  type: piece.type || null, full_stats: piece.full_stats || null,
  reduced_stats: piece.reduced_stats || null, images: piece.images.split("|").filter(Boolean),
  review_status: piece.review_status, source_ref: piece.source
}))
const schedule = [
  ["1918 Summer 1",7,5,true],["1918 Summer 2",8,6,true],["1918 Fall",8,6,true],
  ["1919 Winter",7,5,true],["1919 Spring 1",8,6,true],["1919 Spring 2",8,6,true],
  ["1919 Summer 1",9,7,true],["1919 Summer 2",9,7,true],["1919 Fall",9,7,true],
  ["1920 Winter",6,5,false],["1920 Spring 1",7,6,false],["1920 Spring 2",8,7,false],
  ["1920 Summer 1",8,7,false],["1920 Summer 2",8,7,false],["1920 Fall",8,7,false],
  ["1921 Winter",6,5,false]
]
const turns = schedule.map(([season, handSize, actionRounds, politicalPhase], index) => ({ number: index + 1, season, handSize, actionRounds, politicalPhase }))
const tables = {
  combat: { army: [
    [0,0,1,1,2,2,3,3,4,4,4],[0,1,1,2,2,3,3,4,4,5,5],
    [1,1,2,2,3,3,4,4,5,5,6],[1,1,2,3,3,4,4,5,5,6,7],
    [1,2,3,3,4,4,5,5,6,7,8],[1,2,3,4,4,5,5,6,6,7,9]
  ], corps: [
    [0,0,0,1,1,1,1,1],[0,0,1,1,1,1,2,2],
    [0,0,1,1,1,2,2,3],[0,1,1,1,2,2,2,3],
    [1,1,1,2,2,2,3,3],[1,1,2,2,2,3,3,4]
  ] },
  political_card_generation: "Supplement §15.1 p.8",
  cp_withdrawal: [
    ["NYET","1B","2B"],["1B","1B 1R","2B 1R"],["1B","2B","3B 1R"],
    ["1B 1R","2B 1R","3B 2R"],["1B 1R","2B 2R","3B 3R"],["1B 2R","2B 3R","3B 4R"]
  ]
}
const paperPlacements = paperSetup.placements.map(placement => {
  const matches = spaces.filter(space => space.printed_number === placement.printedNumber)
  if (matches.length !== 1) throw new Error(`Ambiguous paper setup number ${placement.printedNumber}`)
  return { ...placement, zone_id: matches[0].id }
})
const leaderCardCandidates = cardFaces.filter(card => card.category === "leader")
const archdukeNeutral = leaderCardCandidates.find(card => card.id === "lc-brn-archduke")
const archdukeWhite = leaderCardCandidates.find(card => card.id === "lc-wh-archduke")
if (!archdukeNeutral || !archdukeWhite) throw new Error("Archduke Wilhelm leader variants missing")
archdukeNeutral.alternateFaceId = archdukeWhite.id
archdukeWhite.variantOf = archdukeNeutral.id
const activeLeaders = leaderCardCandidates.filter(card => !card.variantOf)
if (activeLeaders.length !== 44) throw new Error(`Expected 44 leader identities, found ${activeLeaders.length}`)
const data = { spaces, edges, cardFaces, cards: cardFaces.filter(card => card.category !== "leader").concat(activeLeaders), leaderCardCandidates, pieces, turns, tables, setup: { campaign: { turns: 16, resourceCenters: { RED: 8, WHITE: 7 }, vcMarkers: { RED: 9, WHITE: 10 }, authority: paperSetup.authority, placements: paperPlacements, strategicReserve: paperSetup.strategicReserve, reserveSource: paperSetup.reserveSource } } }
if (spaces.length !== 308 || edges.length !== 356 || cardFaces.length !== 221 || pieces.length !== 517) throw new Error("Source corpus counts changed; review required")
const moduleSource = `"use strict"\nconst data = ${JSON.stringify(data)}\nif (typeof module !== "undefined") module.exports = data\n`
fs.writeFileSync(path.join(root, "data.js"), moduleSource)
// The Vassal polygon defines the zone. Use the printed artwork for its display anchor.
const layout = { width: 6675, height: 5175, aliases: mapAuthority.displayAliases, spaces: Object.fromEntries(spaces.map((space, index) => {
  const { circle_x, circle_y } = rawSpaces[index]
  const [x, y] = mapAuthority.displayAnchors[space.id] ??
    (circle_x && circle_y ? [Number(circle_x), Number(circle_y)] : [space.x, space.y])
  return [space.id, { x, y, polygon: space.polygon }]
})) }
for (const [alias, id] of Object.entries(layout.aliases)) {
  const { x, y } = layout.spaces[id]
  Object.assign(layout.spaces[alias], { x, y })
}
fs.writeFileSync(path.join(root, "layout.js"), `"use strict"\nconst layout = ${JSON.stringify(layout)}\nif (typeof module !== "undefined") module.exports = layout\n`)
process.stdout.write(`Wrote ${spaces.length} spaces, ${edges.length} edges, ${cardFaces.length} card faces, ${pieces.length} piece slots.\n`)
