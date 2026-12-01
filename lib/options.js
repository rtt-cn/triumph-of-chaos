"use strict"

const booleans = [
  "leader_cards", "optional_setup", "no_in_fighting", "no_special_actions",
  "white_tide", "home_region_rs_loss", "enemy_home_region_rs_bonus",
  "white_spends_rs_first", "vinny_ip_limit", "strict_in_fighting",
  "makhno_goes_green"
]
const politicalModes = ["standard", "rulebook_random_1_to_3", "supplement_random_3"]
const inFightingModes = ["standard", "disabled", "strict"]

function normalizeOptions(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("options must be an object")
  for (const key of Object.keys(input)) if (![...booleans, "political_mode", "in_fighting"].includes(key)) throw new Error(`Unknown option: ${key}`)
  const output = Object.fromEntries(booleans.map(key => [key, false]))
  for (const key of booleans) {
    if (key in input) {
      if (typeof input[key] !== "boolean" && !["true", "false"].includes(input[key])) throw new TypeError(`${key} must be a boolean`)
      output[key] = input[key] === true || input[key] === "true"
    }
  }
  output.political_mode = input.political_mode ?? "standard"
  if (!politicalModes.includes(output.political_mode)) throw new Error("Invalid political mode")
  if ("in_fighting" in input) {
    if (!inFightingModes.includes(input.in_fighting)) throw new Error("Invalid in-fighting mode")
    if ("no_in_fighting" in input || "strict_in_fighting" in input) throw new Error("Incompatible in-fighting options")
    output.no_in_fighting = input.in_fighting === "disabled"
    output.strict_in_fighting = input.in_fighting === "strict"
  }
  if (output.no_in_fighting && output.strict_in_fighting) throw new Error("Incompatible in-fighting options")
  return output
}

module.exports = { booleans, politicalModes, normalizeOptions }
