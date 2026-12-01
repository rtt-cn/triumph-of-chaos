"use strict"
const fs = require("node:fs")
const path = require("node:path")

const root = path.resolve(__dirname, "..")
const source = fs.readFileSync(path.join(root, "docs/rules/source-text/supplement.md"), "utf8").replace(/\r\n/g, "\n")
const begin = source.indexOf("Units on Map")
const end = source.indexOf("Units in Strategic Reserve", begin)
if (begin < 0 || end < 0) throw new Error("Supplement setup section missing")
const excerpt = source.slice(begin, end)
const groups = [
  ["RED", "RED (11 Armies", "WHITE  (9 Armies", "RED", 3],
  ["WHITE", "WHITE  (9 Armies", "Other Forces", "WHITE", 4],
  ["CENTRAL_POWERS", "Central Powers (6 armies", "Czech Legion (3 armies", null, 4],
  ["CZECH_LEGION", "Czech Legion (3 armies", "Socialist Revolutionaries", "WHITE", 4],
  ["SOCIALIST_REVOLUTIONARIES", "Socialist Revolutionaries", "(Note: SocRev begins", "WHITE", 4]
]
const placements = []
for (const [faction, startText, endText, controller, pdfPage] of groups) {
  const first = excerpt.indexOf(startText)
  const last = excerpt.indexOf(endText, first + startText.length)
  if (first < 0 || last < 0) throw new Error(`Could not delimit ${faction} setup`)
  for (const line of excerpt.slice(first, last).split(/\r?\n/)) {
    const match = line.match(/^\s*(\d{3})\s+(.+?)\s*(?:–|-|:)\s+(.+?)\s*$/)
    if (!match) continue
    const [, printedNumber, printedName, raw] = match
    const unitsRaw = raw.endsWith("Lenin (backside –") ? `${raw} wounded)` : raw
    placements.push({ faction, controller, printedNumber, printedName, unitsRaw,
      source: { file: "ToCv2 Supplement MAY 2020 v2.3p.pdf", pdfPage, section: "14.1 Units on Map", printedLine: line.trim() } })
  }
}
if (placements.length < 75) throw new Error(`Only ${placements.length} printed setup locations were parsed`)
const strategicReserve = {
  RED: ["Red Elite corps 1", "Red Elite corps 2", "Red corps 21", "Red corps 22", "Red corps 23"],
  WHITE: ["AFSRc3", "AFSRc4", "Don elite c1", "Don c2", "Don c3", "Don CAV c1", "Si c5", "Si elite c1", "Si Cos c4"],
  CZECH_LEGION: ["Czech Legion c4", "Czech Legion elite c1", "Czech Legion elite c2"],
  CENTRAL_POWERS: [], SOCIALIST_REVOLUTIONARIES: []
}
const result = { authority: "supplement_14_1_with_paper_map_and_faq_precedence", placements,
  strategicReserve, reserveSource: { file: "ToCv2 Supplement MAY 2020 v2.3p.pdf", pdfPage: 4, section: "14.1 Units in Strategic Reserve" } }
fs.writeFileSync(path.join(root, "data/paper-campaign-setup.json"), JSON.stringify(result, null, 2) + "\n")
process.stdout.write(`Extracted ${placements.length} paper setup locations.\n`)
