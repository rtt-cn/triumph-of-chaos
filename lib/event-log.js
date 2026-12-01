"use strict"

const { spaces } = require("../data.js")
const spaceNames = new Map(spaces.map(space => [space.id, `${space.printed_number} ${space.name}`.trim()]))
const location = id => id === "reserve" ? "Strategic Reserve" : spaceNames.get(id) ?? id ?? "off map"
const cardName = card => {
  const code = card.category === "political" ? `PC ${card.number}` :
    `${card.side[0]}${String(card.number).padStart(2, "0")}`
  return card.title ? `${code} (${card.title})` : code
}
const position = value => {
  const positions = ["RED control", "RED influence", "neutral", "WHITE influence", "WHITE control"]
  return (typeof value === "number" ? positions[value + 2] : undefined) ??
    value?.toLowerCase().replaceAll("_", " ")
}
const flagNames = {
  additionalAlliedRsPerPhase: "Additional WHITE Allied replacement steps per phase",
  blockedNextActionEvent: "Blocked action event",
  cpWithdrawalAtTurnEnd: "Socialist Revolutionary withdrawal scheduled at turn end",
  finlandRussiaBorderOpen: "Finland–Russia border open",
  japanAtWar: "Japan at war",
  leaderRatingModifier: "Leader rating modifier",
  makhnoControlExpiresAt: "Makhno control expires",
  noFactionActivation: "Faction activation restricted (WHITE must roll 1–2 until released by RED attack or home entry)",
  noReplacementsFor: "Replacements blocked for",
  permitFinlandWhiteControl: "Finland eligible for WHITE control",
  polishPeaceRollEachLogistics: "Polish Peace roll scheduled each Logistics Phase",
  redFactionRSBlocked: "RED faction replacement steps blocked",
  republicIpIgnored: "Republic influence ignored this phase",
  southeastOpenFor: "Southeast open for",
  ukraineIpIgnored: "Ukraine influence ignored this phase",
  westernAlliesActivatable: "Western Allies eligible for activation",
  whiteAlliedRsPerTurn: "WHITE Allied replacement steps per turn"
}
const change = (label, before, after) => `${label}: ${before ?? "—"} → ${after ?? "—"}.`
const count = (label, before = 0, after = 0) => `${label}: ${after > before ? "+" : ""}${after - before} (${before} → ${after}).`
const entries = value => Object.entries(value ?? {})
const setting = value => typeof value === "string" ? value.replaceAll("_", " ") :
  typeof value === "boolean" ? value ? "yes" : "no" : value
const settingChange = (label, before, after) => change(label, setting(before), setting(after))

function snapshot(game) {
  return structuredClone({
    pieces: game.pieces, politics: game.politics, action: game.action, events: game.events,
    reinforcement: game.reinforcementTrack, replacements: game.replacementSteps,
    inFighting: game.inFighting, assets: game.specialAssets, restrictions: game.turnRestrictions,
    vp: game.vp,
    discardCount: { RED: game.discard?.RED?.length, WHITE: game.discard?.WHITE?.length }
  })
}

function effects(before, after) {
  const lines = []
  function field(label, oldValue, newValue, format = change) {
    if (oldValue !== newValue) lines.push(format(label, oldValue, newValue))
  }
  function counters(label, oldValues, newValues) {
    for (const name of new Set([...Object.keys(oldValues ?? {}), ...Object.keys(newValues ?? {})]))
      field(`${name} ${label}`, oldValues?.[name] ?? 0, newValues?.[name] ?? 0, count)
  }
  function flags(oldFlags, newFlags) {
    for (const [key, value] of entries(newFlags)) {
      const label = flagNames[key] ?? key.replace(/[A-Z]/g, letter => " " + letter.toLowerCase())
      const previous = oldFlags?.[key]
      if (key === "noFactionActivation") {
        if (previous?.sourceEvent !== value.sourceEvent) lines.push(label + ".")
      } else if (value && typeof value === "object") {
        for (const [name, next] of entries(value))
          field(`${label} ${name}`, previous?.[name], next, settingChange)
      } else if (value === true && !previous) lines.push(label + ".")
      else field(label, previous, value, settingChange)
    }
  }
  const newPieceIds = new Set((after.pieces ?? []).map(piece => piece.id))
  const oldPieces = new Map((before.pieces ?? []).map(piece => [piece.id, piece]))
  for (const piece of oldPieces.values())
    if (!newPieceIds.has(piece.id)) lines.push(`Removed ${piece.name} from ${location(piece.zone_id)}.`)
  for (const piece of after.pieces ?? []) {
    const previous = oldPieces.get(piece.id)
    if (!previous) lines.push(`Placed ${piece.name} (${piece.side ?? piece.camp}) at ${location(piece.zone_id)}.`)
    else {
      const label = `${piece.name} at ${location(piece.zone_id)}`
      field(`${label}, side`, previous.side ?? previous.camp, piece.side ?? piece.camp)
      field(`${label}, status`, previous.status ?? "full", piece.status ?? "full")
      field(`${label}, strength steps`, previous.steps, piece.steps, count)
      field(`${piece.name}, location`, location(previous.zone_id), location(piece.zone_id))
    }
  }

  const previousPolitics = before.politics ?? {}, currentPolitics = after.politics ?? {}
  for (const [name, marker] of entries(currentPolitics.fcm)) {
    const previous = previousPolitics.fcm?.[name] ?? {}
    field(`${name} faction control marker`, position(previous.position ?? previous.control), position(marker.position ?? marker.control))
    field(`${name} control`, previous.control ?? "NEUTRAL", marker.control ?? "NEUTRAL")
    field(`${name} eligible for control by`, previous.eligibleControl, marker.eligibleControl)
    if (marker.locked && !previous.locked) lines.push(`Locked the ${name} faction control marker.`)
    if (marker.permanentlyNeutral && !previous.permanentlyNeutral) lines.push(`${name} became permanently neutral.`)
  }
  for (const [name, track] of entries(currentPolitics.pit))
    field(`${name} political involvement track`, previousPolitics.pit?.[name]?.value ?? 0, track.value ?? 0, count)
  counters("faction replacement steps", previousPolitics.factionReplacementSteps, currentPolitics.factionReplacementSteps)
  for (const side of ["RED", "WHITE"]) {
    counters(`${side} influence points`, previousPolitics.influence?.[side], currentPolitics.influence?.[side])
    const old = before.inFighting?.[side], current = after.inFighting?.[side]
    if (current?.startsTurn !== undefined && current.startsTurn !== old?.startsTurn)
      lines.push(`${side} in-fighting scheduled for turn ${current.startsTurn}.`)
    if (current?.active !== old?.active && old?.active) lines.push(`Ended ${side} in-fighting.`)
    const previousAssets = new Map((before.assets?.[side] ?? []).map(asset => [asset.id, asset]))
    for (const asset of after.assets?.[side] ?? []) {
      const previous = previousAssets.get(asset.id)
      const label = asset.name ?? asset.id
      if (!previous) lines.push(`Added ${side} special asset ${label}.`)
      else field(`${side} special asset ${label}`, previous.status, asset.status)
    }
    const discarded = (after.discardCount[side] ?? 0) - (before.discardCount[side] ?? 0)
    if (discarded > 0) lines.push(`${side} discarded ${discarded} card${discarded === 1 ? "" : "s"} from hand.`)
  }
  counters("reinforcement track", before.reinforcement, after.reinforcement)
  counters("replacement steps", before.replacements, after.replacements)
  field("Victory points", before.vp, after.vp, count)
  if (currentPolitics.polishPeace?.settled && !previousPolitics.polishPeace?.settled)
    for (const region of currentPolitics.polishPeace.closedRegions) lines.push(`Closed ${region} under Polish Peace.`)
  counters("replacement steps granted in Politics", previousPolitics.replacementSteps, currentPolitics.replacementSteps)
  field("Activations", before.action?.activations ?? 0, after.action?.activations ?? 0, count)
  field("Combat modifier", before.action?.combatModifier ?? 0, after.action?.combatModifier ?? 0)
  for (const [key, label] of entries({
    rsCostAtPhaseEnd: "Replacement steps due at phase end",
    repairsAfterCombat: "Repairs after combat", repairEligibility: "Repair eligibility", offensiveSide: "Offensive side"
  })) field(label, before.action?.[key], after.action?.[key], settingChange)
  const attacks = after.action?.forcedAttacks ?? []
  for (const attack of attacks.slice(before.action?.forcedAttacks?.length ?? 0))
    lines.push(`Required an attack at ${location(attack.zone_id)} (minimum ${attack.minimumRemainingSteps} remaining step).`)
  flags(before.events, after.events)
  flags(before.restrictions, after.restrictions)
  flags(previousPolitics.turnRestrictions, currentPolitics.turnRestrictions)
  for (const request of (currentPolitics.pendingNoAct ?? []).slice(previousPolitics.pendingNoAct?.length ?? 0))
    lines.push(`${request.actor} must choose a space for a NO ACT marker against ${request.target}.`)
  for (const request of (currentPolitics.pendingFactionRS ?? []).slice(previousPolitics.pendingFactionRS?.length ?? 0))
    lines.push(`${request.side} may allocate ${request.count} faction replacement steps to ${request.eligible.join(", ")}.`)
  return lines
}

function resolve(game, heading, apply, rolls = []) {
  const before = snapshot(game)
  const resultCount = game.politics?.randomResults?.length ?? 0
  const logStart = game.log.length
  apply()
  const lines = effects(before, snapshot(game))
  for (const { die } of (game.politics?.randomResults ?? []).slice(resultCount)) rolls.push(`Rolled ${die}.`)
  if (!lines.length && game.log.length === logStart) lines.push("No additional effect.")
  game.log.splice(logStart, 0, heading, ...rolls.map(line => "• " + line))
  game.log.push(...lines.map(line => "• " + line))
}

module.exports = { cardName, location, resolve }
