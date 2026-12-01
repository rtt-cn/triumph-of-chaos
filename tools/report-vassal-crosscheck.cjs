"use strict"
const fs = require("node:fs")
const path = require("node:path")
const root = path.resolve(__dirname, "..")
const data = require("../data.js")
const { parseAll } = require("./parse-vassal-setup.cjs")
const campaign = parseAll().campaign
const paper = data.setup.campaign.placements
const paperZones = new Set(paper.map(item => item.zone_id))
const vassalZones = new Set(campaign.pieces.map(piece => piece.zone_id).filter(Boolean))
const vassalOnly = [...vassalZones].filter(zone => !paperZones.has(zone)).map(zone_id => ({
  zone_id, name: data.spaces.find(space => space.id === zone_id)?.name || "",
  pieces: campaign.pieces.filter(piece => piece.zone_id === zone_id).map(piece => ({ name: piece.name, slot_id: piece.slot_id, source_offset: piece.source_offset }))
}))
const report = {
  source: campaign.source,
  authority: { opening: "Supplement §14.1 and paper map, with FAQ corrections", vassal: "cross_check_only" },
  paperPrintedLocations: paperZones.size,
  vassalZoneLocations: vassalZones.size,
  paperLocationsFoundInVassal: [...paperZones].filter(zone => vassalZones.has(zone)).length,
  vassalMapStacks: campaign.mapStacks.length,
  vassalMatchedPieceSlots: campaign.pieces.length,
  vassalPiecesWithoutMapZone: campaign.pieces.filter(piece => !piece.zone_id).length,
  vassalOnlyLocations: vassalOnly,
  unresolvedInstances: campaign.sourceConflicts,
  note: "Vassal presence at a paper location does not verify identity, face side, control, or all printed setup flags. The six extra coordinates are kept as differences, not imported into the authoritative opening."
}
fs.writeFileSync(path.join(root, "data/vassal-campaign-crosscheck.json"), JSON.stringify(report, null, 2) + "\n")
process.stdout.write(`Cross-checked ${report.paperLocationsFoundInVassal}/${report.paperPrintedLocations} paper locations; ${vassalOnly.length} Vassal-only coordinates.\n`)
