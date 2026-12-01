"use strict"
const fs = require("node:fs")
const path = require("node:path")

const root = path.resolve(__dirname, "..")
const tests = fs.readdirSync(path.join(root, "test")).filter(name => name.endsWith(".test.cjs"))
const expected = [
  ["PoG utilities", "pog-core.test.cjs", "lib/pog-core.js"],
  ["paper map and movement", "map.test.cjs", "lib/map.js"],
  ["generated rules data", "data.test.cjs", "data.js"],
  ["politics", "politics.test.cjs", "lib/politics.js"],
  ["factions", "factions.test.cjs", "lib/factions.js"],
  ["cards and individual faces", "cards.test.cjs", "lib/cards.js"],
  ["110 action-event effects", "action-events.test.cjs", "lib/action-events.js"],
  ["FAQ semantic scenarios", "faq-semantics.test.cjs", "lib/logistics.js"],
  ["RTT event integration", "event-integration.test.cjs", "rules.js"],
  ["campaign OPS, SR, RS and event choices", "campaign-interactions.test.cjs", "rules.js"],
  ["campaign action engine", "campaign-interactions.test.cjs", "lib/campaign-actions.js"],
  ["paper map authority and remaining campaign gaps", "full-campaign-gaps.test.cjs", "data/map-authority.json"],
  ["political choice interactions", "full-campaign-gaps.test.cjs", "lib/political-choices.js"],
  ["complete-game playtest and replay", "playtest-machine.test.cjs", "tools/playtest-machine.cjs"],
  ["FAQ and optional rule interactions", "campaign-faq-options.test.cjs", "rules.js"],
  ["16-turn military action trace", "campaign-military-trace.test.cjs", "rules.js"],
  ["combat", "combat.test.cjs", "lib/combat.js"],
  ["logistics", "logistics.test.cjs", "lib/logistics.js"],
  ["victory", "victory.test.cjs", "lib/victory.js"],
  ["options", "options.test.cjs", "lib/options.js"],
  ["RTT server contract", "rtt.test.cjs", "rules.js"],
  ["16-turn campaign", "campaign.test.cjs", "rules.js"],
  ["client and deployment", "client.test.cjs", "play.html"],
  ["Vassal setup parser", "vassal-setup.test.cjs", "tools/parse-vassal-setup.cjs"],
  ["source authority", "source-policy.test.cjs", "data/rule-matrix.json"]
]
const missing = expected.filter(([, file, marker]) => !tests.includes(file) || !fs.readFileSync(path.join(root, "test", file), "utf8").includes(marker))
const forbidden = []
let declared = 0
for (const file of tests) {
  const source = fs.readFileSync(path.join(root, "test", file), "utf8")
  declared += [...source.matchAll(/\btest\s*\(/g)].length
  if (/\btest\.(skip|todo|only)\s*\(/.test(source)) forbidden.push(file)
}
const cardSource = fs.readFileSync(path.join(root, "csv/cards.csv"), "utf8")
const cardFaceCount = [...cardSource.matchAll(/^(?:action|political|lc)-[^,\r\n]+,/gm)].length
const actionContracts = fs.readFileSync(path.join(root, "test/fixtures/action-event-contracts.txt"), "utf8")
  .split(/\r?\n/).filter(line => line && !line.startsWith("#")).map(line => line.split("|"))
const expectedActionIds = ["R", "W"].flatMap(side => Array.from({ length: 55 }, (_, index) => `${side}${String(index + 1).padStart(2, "0")}`))
const actualActionIds = actionContracts.map(row => row[0])
const actionContractComplete = actionContracts.length === 110 && actionContracts.every(row => row.length === 7) &&
  expectedActionIds.every(id => actualActionIds.includes(id)) && new Set(actualActionIds).size === 110
const actionFamilyNames = [...new Set(actionContracts.map(row => row[1]))]
const actionTestSource = fs.readFileSync(path.join(root, "test/action-events.test.cjs"), "utf8")
const actionFamiliesCovered = actionFamilyNames.every(kind => kind === "political_bid" ?
  actionTestSource.includes('contract.kind === "political_bid"') : actionTestSource.includes(`case "${kind}":`))
const faqSource = fs.readFileSync(path.join(root, "test/faq-semantics.test.cjs"), "utf8")
const faqCases = [...faqSource.matchAll(/\btest\("FAQ /g)].length
const faqMatrix = JSON.parse(fs.readFileSync(path.join(root, "data/rule-matrix.json"), "utf8")).faqCorrections
const faqCoverage = faqMatrix.every(item => item.test_ids.some(id =>
  [faqSource, actionTestSource, ...tests.filter(file => !["faq-semantics.test.cjs", "action-events.test.cjs"].includes(file))
    .map(file => fs.readFileSync(path.join(root, "test", file), "utf8"))].some(source => source.includes(id))))
const good = missing.length === 0 && forbidden.length === 0 && cardFaceCount === 221 &&
  fs.existsSync(path.join(root, "docs/rules/FAQ_SEMANTIC_DECISIONS.md")) &&
  actionContractComplete && actionFamiliesCovered && faqCases >= 18 && faqCoverage
const report = [
  "# ToC test coverage audit",
  "",
  `Static audit: **${good ? "PASS" : "FAIL"}**.`,
  `Module families: ${expected.length - missing.length}/${expected.length}; test files: ${tests.length}; explicitly declared tests: ${declared}; per-face generated cases: ${cardFaceCount}.`,
  `Action effect predictions: ${actionContracts.length}/110, complete IDs and schema: ${actionContractComplete ? "yes" : "no"}.`,
  `Action effect families with state assertions: ${actionFamiliesCovered ? actionFamilyNames.length : "incomplete"}/${actionFamilyNames.length}.`,
  `FAQ semantic scenarios: ${faqCases}; all correction groups have an exact test ID: ${faqCoverage ? "yes" : "no"}.`,
  `Skipped/todo/only files: ${forbidden.length ? forbidden.join(", ") : "none"}.`,
  `Missing module families: ${missing.length ? missing.map(x => x[0]).join(", ") : "none"}.`,
  "",
  "| Module family | Test file | Target |",
  "|---|---|---|",
  ...expected.map(([name, file, target]) => `| ${name} | \`test/${file}\` | \`${target}\` |`),
  ""
].join("\n")
fs.writeFileSync(path.join(root, "docs/TEST_COVERAGE_AUDIT.md"), report)
process.stdout.write(report)
if (!good) process.exitCode = 1
