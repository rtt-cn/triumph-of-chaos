"use strict"
const data = require("../data.js")
const core = require("./pog-core.js")
const politics = require("./politics.js")
const factions = require("./factions.js")
const { location, cardName } = require("./event-log.js")
const cardById = new Map(data.cardFaces.map(card => [card.id, card]))

function pending(game) {
  const pre = game.politics?.pendingPreEffects?.[0]
  if (pre) return { kind: "pre_effect", actor: pre.actor, request: pre }
  const noAct = game.politics?.pendingNoAct?.[0]
  if (noAct) return { kind: "no_act", actor: noAct.actor, request: noAct }
  const factionRS = game.politics?.pendingFactionRS?.[0]
  if (factionRS) return { kind: "faction_rs", actor: factionRS.side, request: factionRS }
  return null
}
function legal(game) {
  const item = pending(game)
  if (!item) return {}
  if (item.kind === "pre_effect") {
    const { kind } = item.request
    if (kind === "replace_one_each_red_white_box") return { political_choice: ["replace", "decline"] }
    const boxes = ["RED", "WHITE"].filter(box => game.politics.selected.some(card => card.box === box))
    const markerChoices = factions.FACTIONS.flatMap(faction => {
      const marker = game.politics.fcm?.[faction.id]
      if (!marker || marker.permanentlyNeutral) return []
      const positions = ["RED_CONTROL", "RED_INFLUENCE", "NEUTRAL", "WHITE_INFLUENCE", "WHITE_CONTROL"]
      const index = positions.indexOf(marker.position)
      const at = index < 0 ? 2 + (Number(marker.position) || 0) : index
      return ["RED", "WHITE"].filter(side => {
        const target = at + (side === "WHITE" ? 1 : -1)
        return target >= 1 && target <= 3
      }).map(side => `${faction.id}|${side}`)
    })
    if (kind === "replace_all_one_box") return { political_choice: boxes }
    if (kind === "negate_faction_ip_and_shift_fcm") return { political_choice: markerChoices }
    if (kind === "choose_spy_option") return { political_choice: [
      ...boxes.map(box => `replace|${box}`), ...markerChoices.map(choice => `negate|${choice}`)] }
  }
  if (item.kind === "no_act") {
    const targets = [...new Set(game.pieces.filter(piece => (piece.side || piece.camp) === item.request.target)
      .map(piece => piece.zone_id))].filter(zone => game.control[zone] === item.request.target &&
      !game.pieces.some(piece => piece.zone_id === zone &&
        (piece.type === "leader" || piece.type === "leader_or_asset" || piece.elite === true)))
    return targets.length ? { political_choice: targets } : { skip_choice: 1 }
  }
  if (item.kind === "faction_rs") {
    const eligible = item.request.eligible.filter(faction => game.politics.fcm?.[faction]?.control === item.actor)
    return eligible.length ? { political_choice: eligible } : { skip_choice: 1 }
  }
  return {}
}
function apply(game, verb, argument) {
  const item = pending(game)
  if (!item) throw new Error("No political choice pending")
  if (item.kind === "pre_effect") {
    const request = item.request
    game.politics.specialHandled ??= {}
    game.politics.specialHandled[request.sourceCardId] = true
    if (request.kind === "replace_one_each_red_white_box" && argument === "replace") {
      for (const box of ["RED", "WHITE"]) replaceSelected(game, box, false)
    } else if (request.kind === "replace_one_each_red_white_box" && argument === "decline") {
      game.log.push(`${item.actor} declined to replace cards for ${cardName(cardById.get(request.sourceCardId))}.`)
    } else if (request.kind === "replace_all_one_box") replaceSelected(game, argument, true)
    else if (request.kind === "negate_faction_ip_and_shift_fcm") negateFaction(game, argument)
    else if (request.kind === "choose_spy_option") {
      const [choice, ...parts] = argument.split("|")
      if (choice === "replace") replaceSelected(game, parts[0], true)
      else negateFaction(game, parts.join("|"))
    }
    game.politics.pendingPreEffects.shift()
  } else if (item.kind === "no_act") {
    if (verb !== "skip_choice") {
      game.noAct ??= {}
      game.noAct[argument] = true
      game.log.push(`${item.actor} placed NO ACT at ${location(argument)} from ${cardName(cardById.get(item.request.sourceCardId))}.`)
    } else game.log.push(`${cardName(cardById.get(item.request.sourceCardId))} had no eligible space for NO ACT.`)
    game.politics.pendingNoAct.shift()
  } else if (item.kind === "faction_rs") {
    if (verb !== "skip_choice") {
      game.politics.factionReplacementSteps ??= {}
      game.politics.factionReplacementSteps[argument] = (game.politics.factionReplacementSteps[argument] || 0) + 1
      game.log.push(`${item.actor} allocated one replacement step to ${argument} from ${cardName(cardById.get(item.request.sourceCardId))}.`)
      item.request.count--
    } else {
      game.log.push(`${cardName(cardById.get(item.request.sourceCardId))} had no eligible faction for replacement steps.`)
      item.request.count = 0
    }
    if (item.request.count <= 0) game.politics.pendingFactionRS.shift()
  }
  return pending(game)
}
function replaceSelected(game, box, all) {
  const rng = core.createRng(game.seed)
  const existing = game.politics.selected.filter(card => card.box === box)
  const replaced = all ? existing : existing.length ? [existing[rng.random(existing.length)]] : []
  for (const entry of replaced) {
    game.politics.selected.splice(game.politics.selected.indexOf(entry), 1)
    game.politicalDiscard ??= []
    game.politicalDiscard.push(entry.id)
    const id = politics.drawPoliticalCard(game, box, rng)
    game.politics.selected.push({ id, box, side: null, method: "random" })
    game.log.push(`${entry.id} replaced by ${id} in ${box}.`)
  }
  game.seed = rng.seed
}
function negateFaction(game, token) {
  const [name, direction] = token.split("|")
  game.politics.negatedFactions ??= []
  game.politics.negatedFactions.push(name)
  for (const side of ["RED", "WHITE"]) if (game.politics.influence?.[side]) delete game.politics.influence[side][name]
  const marker = game.politics.fcm[name]
  const positions = ["RED_CONTROL", "RED_INFLUENCE", "NEUTRAL", "WHITE_INFLUENCE", "WHITE_CONTROL"]
  const current = positions.indexOf(marker.position)
  const index = current < 0 ? 2 + (Number(marker.position) || 0) : current
  marker.position = positions[index + (direction === "WHITE" ? 1 : -1)]
  marker.control = "NEUTRAL"
  game.log.push(`${name} IP negated; FCM shifted toward ${direction}.`)
}
module.exports = { pending, legal, apply }
