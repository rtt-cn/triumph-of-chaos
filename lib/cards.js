"use strict"
const data = require("../data.js")
const politics = require("./politics.js")
const factions = require("./factions.js")
const core = require("./pog-core.js")
const ruleMatrix = require("../data/rule-matrix.json")
const { getActionEvent } = require("./action-events.js")

const handlers = {}
for (const card of data.cardFaces.filter(item => item.category === "action")) {
  const event = getActionEvent(card.id)
  if (event) handlers[card.id] = (game, decision) => event.apply(game, decision)
}
for (const card of data.cardFaces.filter(item => item.category === "political" && item.review_status === "verified")) {
  handlers[card.id] = (game, selectedBy) => {
    for (const item of card.influence || []) politics.applyPoliticalCard(game, item.side, { faction: item.faction, ip: item.ip })
    for (const [side, count] of Object.entries(card.replacement_steps || {})) {
      game.politics.replacementSteps ??= { RED: 0, WHITE: 0 }
      game.politics.replacementSteps[side] += count
    }
    if (card.special_replacement_rule) {
      let count = 0
      let side = "WHITE"
      if (card.special_replacement_rule === "white_half_per_red_republic_cap3")
        count = Math.min(3, Math.ceil(factions.FACTIONS.filter(item => item.category === "republic" && game.politics.fcm?.[item.id]?.control === "RED").length / 2))
      else if (card.special_replacement_rule === "white_all_western_allies_2")
        count = ["Britain", "France", "USA"].every(id => game.politics.fcm?.[id]?.control === "WHITE") ? 2 : 0
      else if (card.special_replacement_rule === "red_lithuania_belarus_2") {
        side = "RED"
        count = ["Lithuania", "Belarus"].every(id => game.politics.fcm?.[id]?.control === "RED") ? 2 : 0
      }
      else throw new Error(`Unknown political RS rule: ${card.special_replacement_rule}`)
      if (count) {
        game.politics.replacementSteps ??= { RED: 0, WHITE: 0 }
        game.politics.replacementSteps[side] += count
      }
    }
    if (card.random_rule === "red_ip_each_republic_and_white_2rs_on_1_to_3") {
      const rng = core.createRng(game.seed)
      const die = rng.rollDie()
      game.seed = rng.seed
      game.politics.randomResults ??= []
      game.politics.randomResults.push({ cardId: card.id, die })
      if (die <= 3) {
        for (const faction of factions.FACTIONS.filter(item => item.category === "republic"))
          politics.applyPoliticalCard(game, "RED", { faction: faction.id, ip: 1 })
        game.politics.replacementSteps ??= { RED: 0, WHITE: 0 }
        game.politics.replacementSteps.WHITE += 2
      }
    } else if (card.random_rule === "lenin_wounded_on_1_to_5_removed_on_6") {
      const rng = core.createRng(game.seed)
      const die = rng.rollDie()
      game.seed = rng.seed
      game.politics.randomResults ??= []
      game.politics.randomResults.push({ cardId: card.id, die })
      const lenin = game.pieces?.find(piece => /^Lenin\b/.test(piece.name))
      if (lenin) {
        if (die === 6) game.pieces = game.pieces.filter(piece => piece !== lenin)
        else lenin.status = "wounded"
      }
    } else if (card.random_rule) {
      throw new Error(`Unknown political random rule: ${card.random_rule}`)
    }
    if (game.politics.specialHandled?.[card.id]) {
      // The RTT pre-effect choice already resolved this special political card.
    } else if (card.special_political_rule === "selected_side_may_replace_one_pc_in_both_boxes") {
      if (["RED", "WHITE"].includes(selectedBy)) {
        game.politics.pendingChoices ??= []
        game.politics.pendingChoices.push({ actor: selectedBy, sourceCardId: card.id, kind: "replace_one_each_red_white_box" })
      }
    } else if (card.special_political_rule === "nest_of_spies") {
      const rng = core.createRng(game.seed)
      const die = rng.rollDie()
      game.seed = rng.seed
      const redVCs = game.vcMarkers?.RED || 0, whiteVCs = game.vcMarkers?.WHITE || 0
      const leader = redVCs >= whiteVCs ? "RED" : "WHITE"
      game.politics.randomResults ??= []
      game.politics.randomResults.push({ cardId: card.id, die })
      game.politics.pendingChoices ??= []
      game.politics.pendingChoices.push({ actor: die === 6 ? leader === "RED" ? "WHITE" : "RED" : leader,
        sourceCardId: card.id, kind: die <= 3 ? "replace_all_one_box" : die <= 5 ? "negate_faction_ip_and_shift_fcm" : "choose_spy_option" })
    } else if (card.special_political_rule === "ignore_republic_ip_this_phase") {
      game.politics.turnRestrictions ??= {}
      game.politics.turnRestrictions.republicIpIgnored = true
      for (const side of ["RED", "WHITE"])
        for (const faction of factions.FACTIONS.filter(item => item.category === "republic"))
          if (game.politics.influence?.[side]) game.politics.influence[side][faction.id] = 0
    } else if (card.special_political_rule === "discard_reshuffle_draw_six") {
      game.politics.pendingReshuffle = { sourceCardId: card.id, drawPerBox: 2,
        boxes: ["RED", "WHITE", "OTHER"], bottomCards: [64, 65, 66], effectsCanceled: true }
    } else if (card.special_political_rule) throw new Error(`Unknown special PC rule: ${card.special_political_rule}`)
    if (card.faction_replacements === "one_per_red_controlled_baltic") {
      game.politics.factionReplacementSteps ??= {}
      for (const faction of ["Estonia", "Latvia", "Lithuania"])
        if (game.politics.fcm?.[faction]?.control === "RED")
          game.politics.factionReplacementSteps[faction] = (game.politics.factionReplacementSteps[faction] || 0) + 1
    }
    if (card.faction_replacement_conditional) {
      const rule = card.faction_replacement_conditional
      if (game.politics.fcm?.[rule.faction]?.control === rule.requires_control) {
        game.politics.factionReplacementSteps ??= {}
        game.politics.factionReplacementSteps[rule.faction] = (game.politics.factionReplacementSteps[rule.faction] || 0) + rule.count
      }
    }
    if (card.conditional_faction_rs_pool) {
      const rule = card.conditional_faction_rs_pool
      const whiteBaltics = ["Estonia", "Latvia", "Lithuania"].filter(id => game.politics.fcm?.[id]?.control === "WHITE")
      const allAllies = ["Britain", "France", "USA"].every(id => game.politics.fcm?.[id]?.control === "WHITE")
      if (rule.trigger === "at_least_one_white_baltic" && whiteBaltics.length || rule.trigger === "white_all_western_allies" && allAllies) {
        const eligible = rule.eligible === "white_controlled_baltics" ? whiteBaltics :
          factions.FACTIONS.filter(item => game.politics.fcm?.[item.id]?.control === "WHITE").map(item => item.id)
        game.politics.pendingFactionRS ??= []
        game.politics.pendingFactionRS.push({ sourceCardId: card.id, side: "WHITE", count: rule.count, eligible })
      }
    }
    for (const rule of [card.pit_shift, ...(card.pit_shifts || [])].filter(Boolean)) {
      const track = game.politics.pit?.[rule.track]
      if (track && (!rule.requires_active || track.active)) politics.movePIT(game, rule.track, rule.delta)
    }
    if (card.pending_no_act) {
      game.politics.pendingNoAct ??= []
      game.politics.pendingNoAct.push({ ...card.pending_no_act, sourceCardId: card.id })
    }
    if (card.selection_restriction && card.selection_restriction.selected_by === selectedBy) {
      game.politics.turnRestrictions ??= {}
      game.politics.turnRestrictions[card.selection_restriction.key] = true
    }
    if (card.turn_restrictions) {
      game.politics.turnRestrictions ??= {}
      Object.assign(game.politics.turnRestrictions, card.turn_restrictions)
      if (card.turn_restrictions.ukraineIpIgnored)
        for (const side of ["RED", "WHITE"])
          if (game.politics.influence?.[side]) game.politics.influence[side].Ukraine = 0
    }
    return game
  }
}
for (const card of data.cardFaces.filter(item => item.category === "leader" && item.review_status === "verified" && item.playable !== false)) {
  handlers[card.id] = (_game, capability) => {
    const letter = { withdrawal: "W", pursuit: "P", reinforce: "R", counterattack: "C", exploitation: "E" }[capability]
    if (!letter) throw new Error(`Unknown leader capability: ${capability}`)
    return { leader: card.title, capability, target: card.ratings[letter], source_ref: card.source_ref }
  }
}
const indexed = new Map(data.cardFaces.map(card => [card.id, { ...card, handler: handlers[card.id] }]))
function catalog() { return [...indexed.values()] }
function getCard(id) { return indexed.get(id) || null }
function eligibleActionCards(side, turn) {
  const lastEra = turn >= 10 ? 1920 : turn >= 4 ? 1919 : 1918
  return data.cardFaces.filter(card => card.category === "action" && card.side === side && card.era && card.era <= lastEra)
}
function playCard(game, side, card, mode) {
  if (!["event", "ops", "sr", "rs", "reinforcement"].includes(mode)) throw new Error("Unknown card mode")
  game.playedCards ??= { RED: {}, WHITE: {} }
  game.playedCards[side] ??= {}
  if (game.playedCards[side][card.id] && !game.hands?.[side]?.includes(card.id)) throw new Error("Card already played")
  game.playedCards[side][card.id] = mode
  game.playHistory ??= []
  game.playHistory.push({ turn: game.turn, round: game.actionRound, side, id: card.id, mode })
  game.discard ??= { RED: [], WHITE: [] }
  game.removed ??= { RED: [], WHITE: [] }
  const destination = mode === "event" && card.remove_after_event ? game.removed : game.discard
  destination[side].push(card.id)
  if (game.hands?.[side]) game.hands[side] = game.hands[side].filter(id => id !== card.id)
  return game
}
function canUseMode(state, mode, round) {
  const restricted = ["sr", "rs", "reinforcement"]
  return !(restricted.includes(mode) && restricted.includes(state.lastRoundMode) && round === state.currentRound + 1)
}
function resolvePoliticalBidCard(game, side, id) {
  game.politicalAside ??= { RED: [], WHITE: [] }
  game.discard ??= { RED: [], WHITE: [] }
  if (!game.politicalAside[side].includes(id)) game.politicalAside[side].push(id)
}
function validateCardRegistry() {
  const active = catalog().filter(card => card.category !== "leader")
  return {
    missingHandlers: active.filter(card => typeof card.handler !== "function").map(card => card.id),
    unverifiedFaces: catalog().filter(card => card.review_status !== "verified").map(card => card.id),
    missingSourceRefs: data.cardFaces.filter(card => !card.source_ref).map(card => card.id),
    unappliedFaqCorrections: ruleMatrix.faqCorrections
      .filter(item => item.status !== "resolved" && item.rule_ids.includes("card_cycle"))
      .map(item => item.id),
    actionCount: data.cardFaces.filter(card => card.category === "action").length,
    politicalCount: data.cardFaces.filter(card => card.category === "political").length,
    activeLeaderCount: data.cards.filter(card => card.category === "leader").length
  }
}
function resolvePoliticalEvent(game, number, selectedBy) {
  const card = data.cardFaces.find(item => item.category === "political" && item.number === number)
  if (card && handlers[card.id]) return handlers[card.id](game, selectedBy)
  throw new Error(`PC ${number} awaits verified card-face transcription`)
}
function canPlayEvent(card, { round, rounds }) {
  const restricted = ["green", "insurrection", "faction_inaction", "treachery", "makhno"]
  if (round > rounds - 2 && (card.tags || []).some(tag => restricted.includes(tag))) return false
  if (round > rounds - 2 && card.id === "action-white-41") return false
  return true
}
function buildDecks(options = {}) {
  return {
    action: data.cardFaces.filter(card => card.category === "action" && card.number <= 53).map(card => card.id),
    political: data.cardFaces.filter(card => card.category === "political").map(card => card.id),
    leader: options.leader_cards ? data.cards.filter(card => card.category === "leader").map(card => card.id) : []
  }
}
module.exports = { catalog, getCard, eligibleActionCards, playCard, canUseMode, resolvePoliticalBidCard, validateCardRegistry, resolvePoliticalEvent, canPlayEvent, buildDecks }
