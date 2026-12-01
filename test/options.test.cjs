"use strict"
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")

const booleans = [
  "leader_cards", "optional_setup", "no_in_fighting", "no_special_actions",
  "white_tide", "home_region_rs_loss", "enemy_home_region_rs_bonus",
  "white_spends_rs_first", "vinny_ip_limit", "strict_in_fighting",
  "makhno_goes_green"
]

test("options: default is FAQ-corrected standard campaign", () => {
  const normalizeOptions = subject("lib/options.js", "normalizeOptions")
  const options = normalizeOptions({})
  assert.equal(options.political_mode, "standard")
  for (const key of booleans) assert.equal(options[key], false, key)
})

for (const key of booleans) {
  test(`options: ${key} is a supported independent build option`, () => {
    const normalizeOptions = subject("lib/options.js", "normalizeOptions")
    const options = normalizeOptions({ [key]: true })
    assert.equal(options[key], true)
    for (const other of booleans.filter(x => x !== key))
      assert.equal(options[other], false, other)
  })
}

test("options: all three political modes are distinct and exclusive", () => {
  const normalizeOptions = subject("lib/options.js", "normalizeOptions")
  for (const mode of ["standard", "rulebook_random_1_to_3", "supplement_random_3"])
    assert.equal(normalizeOptions({ political_mode: mode }).political_mode, mode)
  assert.throws(() => normalizeOptions({ political_mode: "unknown" }))
})

test("options: strict and disabled in-fighting cannot coexist", () => {
  const normalizeOptions = subject("lib/options.js", "normalizeOptions")
  assert.throws(() => normalizeOptions({ strict_in_fighting: true, no_in_fighting: true }))
})

test("options: create form modes map to the existing in-fighting flags", () => {
  const normalizeOptions = subject("lib/options.js", "normalizeOptions")
  for (const mode of ["standard", "disabled", "strict"]) {
    assert.deepEqual(normalizeOptions({ in_fighting: mode }), normalizeOptions({
      no_in_fighting: mode === "disabled",
      strict_in_fighting: mode === "strict",
    }))
  }
  assert.throws(() => normalizeOptions({ in_fighting: "unknown" }), /Invalid in-fighting mode/)
  assert.throws(() => normalizeOptions({ in_fighting: "disabled", strict_in_fighting: true }), /Incompatible in-fighting options/)
})

test("options: unknown or malformed option is rejected, not silently ignored", () => {
  const normalizeOptions = subject("lib/options.js", "normalizeOptions")
  assert.throws(() => normalizeOptions({ secret_advantage: true }))
  assert.throws(() => normalizeOptions({ leader_cards: "yes" }))
})
