"use strict"
const fs = require("node:fs")
const path = require("node:path")
const root = path.resolve(__dirname, "..")
const ruleSpecs = [
  ["campaign_setup", "preparation", "supplement", "14.1", 3, "campaign: opening has paper-map setup, 8/7 RC and 9/10 VC markers", "rules.js:paperOpening/setup"],
  ["turn_schedule", "preparation", "supplement", "14.1", 3, "campaign: exact 16-turn season, hand, round and politics schedule", "data.js:turns"],
  ["map_routes", "action", "rulebook", "3.11", 5, "map: only confirmed connections permit movement", "lib/map.js"],
  ["political_bidding", "politics", "supplement", "15.1", 7, "politics: bid boxes and hidden information", "lib/politics.js"],
  ["faction_control", "politics", "supplement", "15.1", 7, "factions: control marker progression", "lib/factions.js"],
  ["card_cycle", "action", "rulebook", "5.0", 9, "cards: 1919 and 1920 cards enter on turns 4 and 10", "lib/cards.js"],
  ["combat_crt", "action", "rulebook", "8.0", 15, "combat: CRT lookup", "lib/combat.js"],
  ["supply", "logistics", "rulebook", "10.0", 21, "logistics: supply trace", "lib/logistics.js"],
  ["victory", "logistics", "supplement", "14.3", 6, "victory: turn 16 RED needs Poland, both Ukrainian VCs, Omsk and Sevastopol", "lib/victory.js"],
  ["optional_modules", "preparation", "rulebook", "13.9", 33, "options: every declared option has default and serializable setup", "lib/options.js"],
  ["faq_cp_withdrawal", "logistics", "faq", "15.53", 6, "data: tables and complete-campaign setup are materialized", "data.js:tables.cp_withdrawal"],
  ["faq_pc1_pc47", "politics", "faq", "PC1/PC47", 7, "cards: FAQ PC1 and PC47 override generic printed interpretations", "lib/cards.js:resolvePoliticalEvent"]
]
const sourceNames = {
  rulebook: "ToCv2 Rulebook MAY 2020 v2.3.pdf",
  supplement: "ToCv2 Supplement MAY 2020 v2.3p.pdf",
  faq: "ToCv2 Errata FAQ MAY 2020 v2.3p.pdf"
}
const rules = ruleSpecs.map(([id, phase, document, section, page, testId, implementation]) => ({
  id, phase, source_pdf_page: `${sourceNames[document]}#page=${page}`,
  source_section: section, test_case_id: testId, implementation
}))
const corrections = [
  ["opening_resources", 1, ["campaign_setup"], ["campaign: opening has paper-map setup, 8/7 RC and 9/10 VC markers"], "resolved"],
  ["leader_recovery_and_krasnov", 1, ["faction_control"], ["factions: leader recovery"], "pending"],
  ["white_linkup_activation", 1, ["map_routes"], ["factions: WHITE link-up restriction"], "pending"],
  ["attrition_supply", 1, ["supply"], ["logistics: attrition supply"], "pending"],
  ["far_east_wrapup", 1, ["supply"], ["logistics: Far East wrap-up"], "pending"],
  ["tula_322_327", 3, ["campaign_setup"], ["campaign: opening has paper-map setup, 8/7 RC and 9/10 VC markers"], "pending"],
  ["pit_no_backslide", 5, ["political_bidding"], ["politics: involvement threshold"], "pending"],
  ["republic_home_regions", 5, ["faction_control", "supply"], ["factions: republic home region"], "pending"],
  ["ukraine_cooperation", 5, ["faction_control"], ["factions: Ukraine cooperation"], "pending"],
  ["finland_baltics", 5, ["map_routes", "card_cycle"], ["cards: Finnish and Baltic events"], "pending"],
  ["polish_peace", 5, ["victory", "faction_control"], ["victory: Polish peace"], "pending"],
  ["cp_repair_withdrawal", 6, ["faq_cp_withdrawal", "supply"], ["logistics: Central Powers repair and withdrawal"], "pending"],
  ["pc1_pc47", 7, ["faq_pc1_pc47"], ["cards: FAQ PC1 and PC47 override generic printed interpretations"], "resolved"],
  ["ac_event_corrections", 7, ["card_cycle"], ["cards: every playable card has a specific handler and verified face/FAQ provenance"], "pending"]
]
const faqCorrections = corrections.map(([id, pdf_page, rule_ids, test_ids, status]) => ({ id, pdf_page, rule_ids, test_ids, status }))
const mapObservations = ["zone-067", "zone-300", "zone-307"].map(zone_id => ({ zone_id, second_pass: true, runtime_edge: false, reason: "No visually confirmed ordinary edge; sea transit requires a separate rule." }))
const matrix = {
  authorities: { errata: "FAQ", map: "paper_map", cards: "card_face_except_faq" },
  sources: [
    { kind: "rulebook", file: sourceNames.rulebook, authoritative: true },
    { kind: "supplement", file: sourceNames.supplement, authoritative: true },
    { kind: "faq", file: sourceNames.faq, authoritative: true },
    { kind: "paper_map", file: "assets/maps/", authoritative: true },
    { kind: "card_face", file: "assets/cards/", authoritative: true },
    { kind: "vassal", file: "TofC_v2.1_r2/", authoritative: false },
    { kind: "ocr", file: "docs/cards/ocr-candidates.md", authoritative: false }
  ], rules, faqCorrections, unresolvedMapObservations: mapObservations
}
fs.writeFileSync(path.join(root, "data/rule-matrix.json"), JSON.stringify(matrix, null, 2) + "\n")
process.stdout.write(`Indexed ${rules.length} implementation areas and ${faqCorrections.length} FAQ correction groups.\n`)
