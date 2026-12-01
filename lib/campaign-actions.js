"use strict"
const map = require("./map.js")
const combat = require("./combat.js")
const logistics = require("./logistics.js")
const factions = require("./factions.js")
const core = require("./pog-core.js")
const data = require("../data.js")
const { location } = require("./event-log.js")

const factionKey = name => String(name || "").replace(/[^a-z]/gi, "").toLowerCase()
const majorPowers = factions.FACTIONS.filter(faction => faction.category === "major_power")
const majorPower = piece => majorPowers.find(faction => factionKey(faction.id) === factionKey(piece.faction))
const sideOf = (piece, game) => {
  if (piece.side || piece.camp) return piece.side || piece.camp
  const faction = majorPower(piece)
  const control = faction && game?.politics?.fcm?.[faction.id]?.control
  return ["RED", "WHITE"].includes(control) ? control : null
}
const troops = piece => ["army", "corps", "partisan", "insurrection"].includes(piece.type)
const own = (game, side, zone) => game.pieces.filter(piece => piece.zone_id === zone && sideOf(piece, game) === side && troops(piece))
const enemy = (game, side, zone) => game.pieces.filter(piece => piece.zone_id === zone && sideOf(piece, game) !== side && troops(piece))
const controlled = (game, side, zone) => !game.control[zone] || game.control[zone] === side
const closed = game => game.politics?.polishPeace?.closedRegions || []
const step = (game, piece, from, to) => map.isLegalStep({ from, to, faction: piece.faction,
  turnRestrictions: game.politics?.turnRestrictions, closedRegions: closed(game), regionByZone: game.regionByZone })
const movementCost = (game, piece, to) => {
  const edge = map.createMap().edgeBetween(piece.zone_id, to)
  return edge && step(game, piece, piece.zone_id, to) ? map.routeProfile(edge.type).movementCost : Infinity
}
function controlAttackedMajorPowers(game, attacker, zone) {
  // Designer FAQ 15.26; Supplement 15.54 repeats this for the Czech Legion.
  // Paper setup uses CENTRAL_POWERS while the political track uses Central Powers.
  const opponent = attacker === "WHITE" ? "RED" : "WHITE"
  for (const unit of game.pieces.filter(piece => piece.zone_id === zone && troops(piece))) {
    const faction = majorPower(unit)
    if (!faction || ["RED", "WHITE", "GREEN"].includes(sideOf(unit, game))) continue
    const marker = game.politics?.fcm?.[faction.id]
    if (marker && marker.control !== "NEUTRAL") continue
    factions.setFactionControl(game, faction.id, opponent)
    game.politics.fcm[faction.id].position = `${opponent}_CONTROL`
    for (const piece of game.pieces) if (factionKey(piece.faction) === factionKey(faction.id)) {
      piece.side = piece.camp = opponent
    }
    game.log.push(`• ${attacker} attacked neutral ${faction.id}; ${opponent} gained control.`)
  }
}
function capture(game, side, to) {
  const previous = game.control[to]
  if (previous === side) return
  if (data.spaces.some(space => space.id === to && space.vc)) {
    if (["RED", "WHITE"].includes(previous)) {
      game.vcMarkers[previous] = Math.max(0, game.vcMarkers[previous] - 1)
      game.log.push(`• ${previous} lost a victory city (${game.vcMarkers[previous]} remaining).`)
    }
    game.vcMarkers[side]++
    game.log.push(`• ${side} gained a victory city (${game.vcMarkers[side]} total).`)
  }
  game.control[to] = side
  game.log.push(`• Control of ${location(to)}: ${previous ?? "uncontrolled"} → ${side}.`)
}
function stackAllowed(game, side, to, additional) {
  const units = [...own(game, side, to), additional]
  return combat.canStack({ box: false, units: units.length, armies: units.filter(piece => piece.type === "army").length })
}
function regionsAfter(game, zone) {
  return [...(game.actionContext.activated || []), zone].map(id => game.regionByZone?.[id] || id)
}
function activationCost(game, side, zone) {
  const units = own(game, side, zone)
  return units.some(piece => piece.supplied === false || piece.supplyStatus === "out") ? units.length : 1
}
function canActivate(game, side, zone) {
  const ctx = game.actionContext
  if (!own(game, side, zone).length || ctx.activated.includes(zone)) return false
  if (game.noAct?.[zone]) return false
  if (activationCost(game, side, zone) > ctx.remainingCV) return false
  return factions.canActivateTogether({ side, linkedUp: !!game.whiteLinkedUp, regions: regionsAfter(game, zone) })
}
function railReachable(game, side, from) {
  const seen = new Set([from]), queue = [from]
  for (let i = 0; i < queue.length; i++)
    for (const edge of map.createMap().edges) {
      if (edge.type !== "rail" || edge.review_status !== "confirmed_visual") continue
      const to = edge.from === queue[i] ? edge.to : edge.to === queue[i] ? edge.from : null
      if (to && !seen.has(to) && game.control[to] === side && !enemy(game, side, to).length) { seen.add(to); queue.push(to) }
    }
  return seen
}
function srTypeAllowed(ctx, piece) {
  const { armies, corps, leaders } = ctx.srUsage
  if (piece.type === "army") return ctx.cv >= 3 && armies < 1 && (ctx.cv >= 5 ? corps <= 1 : corps === 0) &&
    (ctx.cv >= 4 || leaders === 0)
  if (piece.type === "leader") return ctx.cv >= 3 && leaders < 1 && (ctx.cv >= 5 ? corps <= 1 : corps === 0) &&
    (ctx.cv >= 4 || armies === 0)
  if (piece.type === "corps") return armies || leaders ? ctx.cv >= 5 && corps < 1 : corps < ctx.cv
  return false
}
function legal(game, side) {
  const ctx = game.actionContext
  if (!ctx) return {}
  if (game.combat?.pendingRetreat) {
    const pending = game.combat.pendingRetreat
    if (side !== pending.side) return {}
    const piece = game.pieces.find(item => item.id === pending.unitId)
    const retreat = piece ? map.legalMoves({ from: piece.zone_id, faction: piece.faction,
      closedRegions: closed(game), regionByZone: game.regionByZone }).filter(move =>
      controlled(game, side, move.to) && !enemy(game, side, move.to).length && stackAllowed(game, side, move.to, piece))
      .map(move => `${piece.id}|${move.to}`) : []
    return { retreat }
  }
  const actions = { done: 1 }
  if (ctx.mode === "ops") {
    const zones = [...new Set(game.pieces.filter(piece => sideOf(piece, game) === side && troops(piece)).map(piece => piece.zone_id))]
    const activate = zones.filter(zone => canActivate(game, side, zone))
    actions.activate_move = activate
    actions.activate_combat = activate
    actions.move = []
    actions.attack = []
    actions.advance = []
    for (const piece of game.pieces.filter(item => sideOf(item, game) === side && (ctx.movementBudget?.[item.id] || 0) > 0)) {
      for (const move of map.legalMoves({ from: piece.zone_id, faction: piece.faction,
        closedRegions: closed(game), regionByZone: game.regionByZone, turnRestrictions: game.politics?.turnRestrictions })) {
        if (enemy(game, side, move.to).length || !stackAllowed(game, side, move.to, piece)) continue
        if (move.terrainCost > ctx.movementBudget[piece.id]) continue
        actions.move.push(`${piece.id}|${move.to}`)
      }
    }
    for (const zone of ctx.combatZones) for (const move of map.legalMoves({ from: zone }))
      if (enemy(game, side, move.to).length && own(game, side, zone).length) actions.attack.push(`${zone}|${move.to}`)
    if (ctx.advanceZone) for (const piece of own(game, side, ctx.advanceFrom))
      if (stackAllowed(game, side, ctx.advanceZone, piece)) actions.advance.push(`${piece.id}|${ctx.advanceZone}`)
  }
  if (ctx.mode === "sr") {
    actions.redeploy = []
    if (ctx.remainingCV > 0) for (const piece of game.pieces.filter(item => sideOf(item, game) === side && ["army", "corps", "leader"].includes(item.type) && item.supplied !== false && item.supplyStatus !== "out" && item.zone_id !== "reserve" && !ctx.moved.includes(item.id) && srTypeAllowed(ctx, item))) {
      if (piece.faction === "Green" || piece.type === "insurrection") continue
      for (const to of railReachable(game, side, piece.zone_id))
        if (to !== piece.zone_id && stackAllowed(game, side, to, piece)) actions.redeploy.push(`${piece.id}|${to}`)
      if (piece.type === "corps") actions.redeploy.push(`${piece.id}|reserve`)
    }
  }
  return actions
}
function begin(game, side, mode, cv) {
  game.actionContext = { mode, cv, remainingCV: cv, activated: [], moveZones: [], combatZones: [], moved: [], movementBudget: {}, srUsage: { corps: 0, armies: 0, leaders: 0 }, advanceZone: null, advanceFrom: null }
  game.log.push(`${side} selected ${mode.toUpperCase()} (${cv} CV).`)
}
function perform(game, side, verb, arg) {
  const ctx = game.actionContext
  if (verb === "activate_move" || verb === "activate_combat") {
    const cost = activationCost(game, side, arg)
    ctx.remainingCV -= cost
    game.log.push(`${side} activated ${location(arg)} for ${verb === "activate_move" ? "movement" : "combat"} (${cost} CV, ${ctx.remainingCV} left).`)
    ctx.activated.push(arg)
    ctx[verb === "activate_move" ? "moveZones" : "combatZones"].push(arg)
    if (verb === "activate_move") for (const piece of own(game, side, arg)) {
      ctx.movementBudget[piece.id] = piece.supplied === false || piece.supplyStatus === "out" ? 1 :
        Math.max(1, (piece.movement || 3) - (piece.supplyStatus === "limited" ? 1 : 0))
      game.log.push(`• ${piece.name} received ${ctx.movementBudget[piece.id]} movement points.`)
    }
  } else if (verb === "move" || verb === "redeploy" || verb === "advance" || verb === "retreat") {
    const [id, to] = arg.split("|")
    const piece = game.pieces.find(item => item.id === id)
    const from = piece.zone_id
    piece.zone_id = to
    const past = { move: "moved", redeploy: "redeployed", advance: "advanced", retreat: "retreated" }[verb]
    game.log.push(`${side} ${past} ${piece.name} from ${location(from)} to ${location(to)}.`)
    if (verb === "redeploy") {
      ctx.remainingCV--; ctx.moved.push(id); ctx.srUsage[piece.type === "army" ? "armies" : piece.type === "leader" ? "leaders" : "corps"]++
      game.log.push(`• ${side} spent one SR CV (${ctx.remainingCV} left).`)
    }
    if (verb === "move") {
      const cost = movementCost(game, { ...piece, zone_id: from }, to)
      ctx.moved.push(id); ctx.movementBudget[id] -= cost
      game.log.push(`• ${piece.name} spent ${cost} movement points (${ctx.movementBudget[id]} left).`)
    }
    if (verb === "advance") { ctx.advanceZone = null; capture(game, side, to) }
    if (verb === "retreat") { game.combat.pendingRetreat = null; game.active = ctx.attackingSide; ctx.advanceZone = from }
    if (verb === "move" && piece.supplied !== false && piece.supplyStatus !== "out") capture(game, side, to)
  } else if (verb === "attack") {
    const [from, to] = arg.split("|")
    controlAttackedMajorPowers(game, side, to)
    const attackers = own(game, side, from), defenders = enemy(game, side, to)
    const rng = core.createRng(game.seed)
    const attackerRollRaw = rng.rollDie(), defenderRollRaw = rng.rollDie()
    game.seed = rng.seed
    const attackerStrength = attackers.reduce((sum, piece) => sum + (piece.strength ?? 1), 0)
    const defenderStrength = defenders.reduce((sum, piece) => sum + (piece.strength ?? 1), 0)
    const terrain = game.terrainByZone?.[to] || {}
    const attackerOOS = attackers.some(piece => piece.supplied === false || piece.supplyStatus === "out")
    const defenderOOS = defenders.some(piece => piece.supplied === false || piece.supplyStatus === "out")
    const attackerShift = combat.columnShifts({ attacker: true, marsh: !!terrain.marsh, river: !!terrain.river,
      mountain: !!terrain.mountain, desert: !!terrain.desert, fortress: !!terrain.fortress,
      limitedSupply: attackers.some(piece => piece.supplyStatus === "limited"), outOfSupply: attackerOOS,
      affectedSteps: attackers.reduce((sum, piece) => sum + (piece.steps || 1), 0),
      totalSteps: attackers.reduce((sum, piece) => sum + (piece.steps || 1), 0) })
    const defenderShift = combat.columnShifts({ attacker: false, fortress: !!terrain.fortress, outOfSupply: defenderOOS })
    const attackerCM = attackers.reduce((sum, piece) => sum + (piece.combatModifier || 0), 0) +
      (game.action?.offensiveSide === side ? game.action.combatModifier || 0 : 0) +
      combat.whiteTideModifier({ white_tide: game.options?.white_tide, side,
        qualifying: combat.whiteTideQualifies(game, attackers) })
    const defenderCM = defenders.reduce((sum, piece) => sum + (piece.combatModifier || 0), 0) + (terrain.forest ? 1 : 0)
    const drm = combat.drmsFromCM(attackerCM, defenderCM)
    const attackerRoll = Math.max(1, Math.min(6, attackerRollRaw + drm.attacker))
    const defenderRoll = Math.max(1, Math.min(6, defenderRollRaw + drm.defender))
    const attackerTable = combat.selectTable(attackers), defenderTable = combat.selectTable(defenders)
    const attackerColumn = combat.shiftedStrength(attackerTable, attackerStrength, attackerShift)
    const defenderColumn = combat.shiftedStrength(defenderTable, defenderStrength, defenderShift)
    const defenderLoss = combat.combatResult(attackerTable, attackerRoll, attackerColumn)
    const attackerLoss = combat.combatResult(defenderTable, defenderRoll, defenderColumn)
    game.log.push(`${side} battle from ${location(from)} to ${location(to)}.`)
    game.log.push(`• Attacker rolled ${attackerRollRaw} → ${attackerRoll}, strength ${attackerStrength}, column ${attackerColumn}; inflicted ${defenderLoss} losses.`)
    game.log.push(`• Defender rolled ${defenderRollRaw} → ${defenderRoll}, strength ${defenderStrength}, column ${defenderColumn}; inflicted ${attackerLoss} losses.`)
    function losses(units, count) {
      for (const unit of units) {
        const taken = Math.min(unit.steps ?? 1, count)
        unit.steps = (unit.steps ?? 1) - taken
        count -= taken
        if (taken) game.log.push(`• ${unit.name} lost ${taken} strength step${taken === 1 ? "" : "s"} (${unit.steps} left).`)
      }
    }
    losses(defenders, defenderLoss)
    losses(attackers, attackerLoss)
    game.pieces = game.pieces.filter(piece => {
      if (piece.steps === undefined || piece.steps > 0) return true
      game.log.push(`• Eliminated ${piece.name} at ${location(piece.zone_id)}.`)
      return false
    })
    game.combatLog ??= []
    game.combatLog.push({ from, to, attackerRollRaw, defenderRollRaw, attackerRoll, defenderRoll,
      attackerCM, defenderCM, attackerDRM: drm.attacker, defenderDRM: drm.defender,
      attackerStrength, defenderStrength, attackerShift, defenderShift, attackerColumn, defenderColumn, defenderLoss, attackerLoss })
    ctx.combatZones = ctx.combatZones.filter(zone => zone !== from)
    if (!enemy(game, side, to).length) { ctx.advanceFrom = from; ctx.advanceZone = to }
    else {
      const survivor = enemy(game, side, to)[0]
      game.combat = { pendingRetreat: { side: sideOf(survivor, game), unitId: survivor.id } }
      ctx.attackingSide = side
      game.active = sideOf(survivor, game)
      if (!legal(game, game.active).retreat.length) {
        game.pieces = game.pieces.filter(piece => piece.id !== survivor.id)
        game.combat.pendingRetreat = null
        game.active = side
        ctx.advanceFrom = from
        ctx.advanceZone = to
        game.log.push(`• Eliminated ${survivor.name} at ${location(to)} because no legal retreat was available.`)
      } else game.log.push(`• ${survivor.name} must retreat from ${location(to)}.`)
    }
  }
}
module.exports = { legal, begin, perform }
