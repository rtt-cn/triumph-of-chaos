"use strict"
const data = require("../data.js")
const core = require("./pog-core.js")
const { FACTIONS } = require("./factions.js")
const republics = new Set(FACTIONS.filter(item => item.category === "republic").map(item => item.id))

const politicalCards = {
  RED: { bluff: { number: 54, id: "action-red-54" }, influence: { number: 55, id: "action-red-55" } },
  WHITE: { bluff: { number: 54, id: "action-white-54" }, influence: { number: 55, id: "action-white-55" } }
}
const BOXES = ["RED", "WHITE", "OTHER"]
const CP_WITHDRAWAL = [
  ["NYET", "1B", "2B"], ["1B", "1B 1R", "2B 1R"],
  ["1B", "2B", "3B 1R"], ["1B 1R", "2B 1R", "3B 2R"],
  ["1B 1R", "2B 2R", "3B 3R"], ["1B 2R", "2B 3R", "3B 4R"]
]

function commitBid(game, side, box, cardId) {
  if (!["RED", "WHITE"].includes(side) || !BOXES.includes(box)) throw new Error("Invalid political allocation")
  game.politics ??= {}
  game.politics.bids ??= { RED: {}, WHITE: {} }
  game.politics.bids[side] ??= {}
  if (game.politics.bids[side][box]) throw new Error("Political box already has a bid")
  game.politics.bids[side][box] = cardId
}

function visibleBids(game, viewer) {
  const result = structuredClone(game.politics.bids)
  for (const side of ["RED", "WHITE"])
    if (side !== viewer) for (const box of Object.keys(result[side] || {})) result[side][box] = null
  return result
}

function politicalCardGeneration(redCV, whiteCV) {
  if (![redCV, whiteCV].every(value => Number.isInteger(value) && value >= 0)) throw new RangeError("Invalid card value")
  const combined = redCV + whiteCV
  const difference = Math.abs(redCV - whiteCV)
  const count = combined >= 7 ? 3 : combined >= 4 ? 2 : combined >= 2 ? 1 : 0
  const selectCount = combined >= 7 ? Math.min(difference, 3) : combined >= 4 ? Math.min(difference, 2) : difference ? 1 : 0
  return { count, selectingSide: redCV > whiteCV ? "RED" : whiteCV > redCV ? "WHITE" : null, selectCount, randomCount: count - selectCount }
}

function selectPoliticalCard(game, side, box, cardId) {
  const candidates = game.politics.candidates?.[box] || []
  if (!candidates.includes(cardId)) throw new Error("Card is not available in this political box")
  game.politics.selected ??= []
  game.politics.selected.push({ side, box, id: cardId })
}

function visiblePoliticalCards(game, viewer) {
  if (game.politics.revealed) return (game.politics.selected || []).map(card => card.id)
  if (viewer !== "RED" && viewer !== "WHITE") return []
  return (game.politics.selected || []).filter(card => card.side === viewer).map(card => card.id)
}

function revealPoliticalCards(game) {
  game.politics.revealed = true
  game.undo = []
}

function applyPoliticalCard(game, side, card, useSpecial = false) {
  game.politics.effectUsed ??= { RED: false, WHITE: false }
  if (useSpecial && card.special) {
    if (game.politics.effectUsed[side]) throw new Error("Only one special political effect per phase")
    game.politics.effectUsed[side] = true
  }
  game.politics.influence ??= { RED: {}, WHITE: {} }
  const faction = card.faction || "general"
  if (game.politics.negatedFactions?.includes(faction) ||
    faction === "Ukraine" && game.politics.turnRestrictions?.ukraineIpIgnored ||
    republics.has(faction) && game.politics.turnRestrictions?.republicIpIgnored) {
    if (card.ip) game.log?.push(`• Ignored ${card.ip} ${side} influence points for ${faction}.`)
    return
  }
  game.politics.influence[side][faction] = (game.politics.influence[side][faction] || 0) + (card.ip || 0)
}

function movePIT(game, track, delta) {
  const state = game.politics.pit[track]
  if (!state) throw new Error(`Unknown PIT: ${track}`)
  if (state.value + delta < (state.floor ?? -Infinity)) throw new Error("PIT cannot move below locked threshold")
  state.value += delta
}
const INVOLVEMENT_LEVELS = {
  Poland: ["Poland Only", "Limited", "Limited CO-OP"],
  Ukraine: ["Ukraine NO ACT", "Ukraine Only"]
}
function moveInvolvement(state, proposed) {
  const levels = INVOLVEMENT_LEVELS[state.track]
  if (!levels || !levels.includes(proposed)) throw new Error("Unknown involvement level")
  const maximum = Math.max(levels.indexOf(state.highestReached), levels.indexOf(state.level))
  if (levels.indexOf(proposed) < maximum) throw new Error("PIT cannot backslide")
  return { ...state, level: proposed, highestReached: levels[Math.max(maximum, levels.indexOf(proposed))] }
}

function hasPoliticalPhase(turn) { return turn >= 1 && turn <= 9 }

function cpWithdrawalResult(die, column) {
  if (die < 1 || die > 6 || column < 1 || column > 3) throw new RangeError("CP withdrawal index")
  return CP_WITHDRAWAL[die - 1][column - 1]
}
function politicalDrawPlan({ mode = "standard", redCV, whiteCV, die = 3 }) {
  if (mode === "supplement_random_3") return { count: 3, selectingSide: null, selectCount: 0, randomCount: 3 }
  if (mode === "rulebook_random_1_to_3") {
    const count = Math.max(1, Math.min(3, Math.ceil(die / 2)))
    return { count, selectingSide: null, selectCount: 0, randomCount: count }
  }
  return politicalCardGeneration(redCV, whiteCV)
}
function canSpendIP({ faction, amount, options }) { return !(options?.vinny_ip_limit && faction === "Ukraine" && amount > 1) }
function cardBox(card) { return card.number >= 64 && card.number <= 66 ? "OTHER" : card.side === "GREEN" ? "OTHER" : card.side }
function canSelectPC(card) { return card.selectable_by_player !== false && card.number < 64 }
const politicalCard = id => data.cardFaces.find(card => card.id === id && card.category === "political")
function refillBox(game, box) {
  game.politicalDeck ??= data.cardFaces.filter(card => card.category === "political").map(card => card.id).sort()
  game.politicalDiscard ??= []
  if (game.politicalDeck.some(id => cardBox(politicalCard(id)) === box)) return
  const refilled = game.politicalDiscard.filter(id => cardBox(politicalCard(id)) === box)
  game.politicalDiscard = game.politicalDiscard.filter(id => !refilled.includes(id))
  game.politicalDeck.push(...refilled)
  if (refilled.length) game.log?.push(`• Returned ${refilled.length} discarded political cards to the ${box} draw pile.`)
}
function drawPoliticalCard(game, box, rng) {
  refillBox(game, box)
  const eligible = game.politicalDeck.filter(id => cardBox(politicalCard(id)) === box)
  if (!eligible.length) throw new Error(`Political ${box} deck exhausted`)
  const id = eligible[rng.random(eligible.length)]
  game.politicalDeck.splice(game.politicalDeck.indexOf(id), 1)
  return id
}
function availableForSelection(game, box) {
  return (game.politicalDeck || []).filter(id => cardBox(politicalCard(id)) === box && canSelectPC(politicalCard(id)))
}
function refillSelectionPool(game, box) {
  game.politicalDiscard ??= []
  if (!availableForSelection(game, box).length) {
    const refill = game.politicalDiscard.filter(id => cardBox(politicalCard(id)) === box && canSelectPC(politicalCard(id)))
    game.politicalDiscard = game.politicalDiscard.filter(id => !refill.includes(id))
    game.politicalDeck.push(...refill)
    if (refill.length) game.log?.push(`• Returned ${refill.length} selectable political cards to the ${box} draw pile.`)
  }
  return availableForSelection(game, box)
}
function resolveSpecialCards(game) {
  game.politicalDeck ??= data.cardFaces.filter(card => card.category === "political").map(card => card.id).sort()
  game.politicalDiscard ??= []
  const rng = core.createRng(game.seed)
  const special = game.politics.selected.filter(item => item.box === "OTHER" &&
    [64, 65, 66].includes(politicalCard(item.id)?.number))
  if (!special.length) return game
  const kept = special[rng.random(special.length)]
  const removedOther = game.politics.selected.filter(item => item.box === "OTHER" && item !== kept)
  game.politics.selected = game.politics.selected.filter(item => !removedOther.includes(item))
  game.politicalDiscard.push(...removedOther.map(item => item.id))
  if (politicalCard(kept.id).number === 66) {
    const pool = [...new Set([...game.politicalDeck, ...game.politicalDiscard,
      ...game.politics.selected.map(item => item.id)])]
    const ordinary = pool.filter(id => ![64, 65, 66].includes(politicalCard(id).number))
    const specials = pool.filter(id => [64, 65, 66].includes(politicalCard(id).number))
    rng.shuffle(ordinary)
    game.politicalDeck = ordinary
    game.politicalDiscard = []
    game.politics.selected = []
    for (const box of BOXES) for (let i = 0; i < 2; i++)
      game.politics.selected.push({ id: drawPoliticalCard(game, box, rng), box, side: null, method: "random" })
    game.politicalDeck.unshift(...specials)
    game.politics.specialResolution = { cardId: kept.id, kind: "reshuffle_draw_six" }
  } else game.politics.specialResolution = { cardId: kept.id, kind: "one_special" }
  game.seed = rng.seed
  return game
}
const positions = ["RED_CONTROL", "RED_INFLUENCE", "NEUTRAL", "WHITE_INFLUENCE", "WHITE_CONTROL"]
const positionLabel = index => positions[index].replaceAll("_", " ")
function resolveInfluence(game) {
  const influence = game.politics.influence || { RED: {}, WHITE: {} }
  game.politics.newlyControlled ??= []
  for (const faction of FACTIONS) {
    const name = faction.id
    let amount = (influence.WHITE?.[name] || 0) - (influence.RED?.[name] || 0)
    const marker = game.politics.fcm?.[name]
    if (!marker || marker.permanentlyNeutral || ["CONQUERED", "WITHDRAWN"].includes(marker.control)) continue
    if (game.occupiedFactions?.[name] === marker.control && marker.control !== "NEUTRAL") continue
    let index = positions.indexOf(marker.position)
    if (index < 0 && Number.isInteger(marker.position)) index = Math.max(0, Math.min(4, 2 + marker.position))
    if (index < 0) index = marker.control === "RED" ? 0 : marker.control === "WHITE" ? 4 : 2
    const before = marker.control
    while (amount && (amount > 0 && index < 4 || amount < 0 && index > 0)) {
      const direction = Math.sign(amount)
      const cost = (index === 0 && direction > 0 || index === 4 && direction < 0) ? 3 : 2
      if (Math.abs(amount) < cost) break
      const previous = index
      index += direction
      amount -= direction * cost
      game.log?.push(`• Spent ${cost} net ${direction > 0 ? "WHITE" : "RED"} influence in ${name}: ${positionLabel(previous)} → ${positionLabel(index)}.`)
    }
    marker.position = positions[index]
    marker.control = index === 0 ? "RED" : index === 4 ? "WHITE" : "NEUTRAL"
    if (amount) game.log?.push(`• Cleared ${Math.abs(amount)} unused ${amount > 0 ? "WHITE" : "RED"} net influence in ${name}.`)
    if (marker.control !== before && marker.control !== "NEUTRAL")
      game.politics.newlyControlled.push({ faction: name, side: marker.control, turn: game.turn })
  }
  game.politics.influence = { RED: {}, WHITE: {} }
  return game
}

module.exports = { politicalCards, BOXES, CP_WITHDRAWAL, commitBid, visibleBids, politicalCardGeneration, selectPoliticalCard, visiblePoliticalCards, revealPoliticalCards, applyPoliticalCard, movePIT, moveInvolvement, hasPoliticalPhase, cpWithdrawalResult, politicalDrawPlan, canSpendIP, cardBox, canSelectPC, drawPoliticalCard, availableForSelection, refillSelectionPool, resolveSpecialCards, resolveInfluence }
