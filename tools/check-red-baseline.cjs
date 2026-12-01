"use strict"
const { spawnSync } = require("node:child_process")
const fs = require("node:fs")
const path = require("node:path")

const root = path.resolve(__dirname, "..")
const files = fs.readdirSync(path.join(root, "test")).filter(name => name.endsWith(".test.cjs")).sort().map(name => path.join("test", name))
const run = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...files], {
  cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024
})
const output = `${run.stdout || ""}\n${run.stderr || ""}`
const count = name => Number(output.match(new RegExp(`^# ${name} (\\d+)$`, "m"))?.[1] ?? -1)
const totals = { tests: count("tests"), pass: count("pass"), fail: count("fail"), skipped: count("skipped"), todo: count("todo") }
const failures = [...output.matchAll(/^not ok \d+ - /gm)].length
const missing = [...output.matchAll(/^  error: 'Implementation missing: ([^']+)'/gm)].map(match => match[1])
const good = run.status === 1 && totals.tests > 0 && totals.pass === 0 && totals.fail === totals.tests &&
  totals.skipped === 0 && totals.todo === 0 && failures === totals.tests && missing.length === totals.tests
const report = [
  "# ToC initial red baseline",
  "",
  `Run: \`node tools/check-red-baseline.cjs\``,
  `Result: **${good ? "PASS" : "FAIL"}** for the all-red acceptance check.`,
  `Tests: ${totals.tests}; passed: ${totals.pass}; failed: ${totals.fail}; skipped: ${totals.skipped}; todo: ${totals.todo}.`,
  `Every failure is an absent implementation contract: ${missing.length === totals.tests ? "yes" : "no"}.`,
  "",
  "This confirms the starting state only. It does not prove that the future implementation or the test expectations are correct.",
  "",
  "## Missing implementation targets",
  "",
  ...[...new Set(missing)].sort().map(name => `- \`${name}\``),
  ""
].join("\n")
fs.writeFileSync(path.join(root, "docs/TEST_RED_BASELINE.md"), report)
process.stdout.write(report)
if (!good) {
  process.stderr.write("\nUnexpected non-red result or a test harness failure; inspect npm test output.\n")
  process.exitCode = 1
}
