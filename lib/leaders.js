"use strict"

function leaderCapabilities(name) {
  return { cavalry: name === "Krasnov" }
}
function leaderLossVP({ leader, rating = 0, cause }) {
  if (!["out_of_supply", "failed_retreat"].includes(cause)) return 0
  return leader === "Lenin" ? 4 : rating
}

module.exports = { leaderCapabilities, leaderLossVP }
