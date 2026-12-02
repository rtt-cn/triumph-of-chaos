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
function attackTargets(game, side, ids) {
  if (!ids.length) return []
  const units = ids.map(id => game.pieces.find(p => p.id === id))
  if (units.some(p => !p)) return []
  const origins = [...new Set(units.map(p => p.zone_id))]
  // ToC 8.1: multi-space attacks require a leader and a participating army
  // in that leader's space. PoG's unrestricted combining is not a ToC rule.
  if (origins.length > 1 && !origins.some(zone => units.some(p => p.zone_id === zone && p.type === "army") &&
    game.pieces.some(p => p.zone_id === zone && p.type === "leader" && sideOf(p, game) === side && p.status !== "inactive"))) return []
  return map.legalMoves({ from: origins[0] }).map(m => m.to).filter(to => enemy(game, side, to).length &&
    !game.actionContext.attackedTargets?.includes(to) && origins.every(from => map.legalMoves({ from }).some(m => m.to === to)))
}
function movementSelection(game, side, actions) {
  const ctx = game.actionContext, selected = ctx.movingUnits
  if (!selected) return
  if (ctx.moveZones.length) delete actions.end_movement
  if (!ctx.movingZone) actions.select_move_space = ctx.moveZones.slice()
  const units = selected.map(id => game.pieces.find(p => p.id === id))
  actions.select_move = ctx.groupStarted ? selected.filter(id => !ctx.combatZones.includes(game.pieces.find(p => p.id === id)?.zone_id)) : game.pieces.filter(p => sideOf(p, game) === side &&
    Object.hasOwn(ctx.moveOrigins, p.id) && !ctx.finishedMoving.includes(p.id) && ctx.movementBudget[p.id] > 0 &&
    (!ctx.movingZone || ctx.moveOrigins[p.id] === ctx.movingZone) && (!units.length || p.zone_id === units[0].zone_id)).map(p => p.id)
  actions.move_stack = units.length ? (actions.move || []).filter(t => t.startsWith(units[0].id + "|")).map(t => t.split("|")[1]).filter(to =>
    units.every(p => actions.move.includes(`${p.id}|${to}`)) && combat.canStack({ box: false,
      units: own(game, side, to).length + units.length,
      armies: [...own(game, side, to), ...units].filter(p => p.type === "army").length })) : []
  if (ctx.groupMode) {
    delete actions.move
    if (selected.length) {
      delete actions.end_movement; delete actions.end_move_space
      if (!units.some(p => ctx.combatZones.includes(p.zone_id))) actions.end_unit = 1
    }
  }
}
function combatSelection(game, side, actions) {
  const ctx = game.actionContext
  if (!ctx.attackingUnits) return
  if (ctx.selectionMode && ctx.advanceZone) {
    for (const key of Object.keys(actions)) if (key !== "advance") delete actions[key]
    actions.end_advance = 1
    return
  }
  if (ctx.attackTarget) {
    for (const key of Object.keys(actions)) delete actions[key]
    actions.confirm_attack = 1; actions.cancel_attack = 1
    return
  }
  const eligible = ctx.combatZones.flatMap(zone => own(game, side, zone)).filter(p => !ctx.attackedUnits.includes(p.id))
  actions.select_attacker = eligible.filter(p => ctx.attackingUnits.includes(p.id) || attackTargets(game, side, [...ctx.attackingUnits, p.id]).length).map(p => p.id)
  actions.choose_attack_target = attackTargets(game, side, ctx.attackingUnits)
  if (ctx.attackingUnits.length) { delete actions.done; actions.cancel_attack = 1 }
  if (ctx.selectionMode) delete actions.attack
}
function legal(game, side) {
  const ctx = game.actionContext
  if (!ctx) return {}
  if (game.combat?.pendingLoss) {
    const pending = game.combat.pendingLoss
    if (side !== pending.side) return {}
    const take_loss = pending.remaining > 0 ? pending.units.filter(id => game.pieces.some(p => p.id === id && (p.steps ?? 1) > 0)) : []
    return take_loss.length ? { take_loss } : { done_losses: 1 }
  }
  if (game.combat?.pendingRetreat) {
    const pending = game.combat.pendingRetreat
    if (side !== pending.side) return {}
    if (pending.unitIds && !pending.unitIds.length) return { done_retreat: 1 }
    const retreat = [], eliminate_unit = []
    for (const id of pending.unitIds || [pending.unitId]) {
      const piece = game.pieces.find(item => item.id === id)
      const routes = piece ? map.legalMoves({ from: piece.zone_id, faction: piece.faction,
      closedRegions: closed(game), regionByZone: game.regionByZone }).filter(move =>
      controlled(game, side, move.to) && !enemy(game, side, move.to).length && stackAllowed(game, side, move.to, piece))
      .map(move => `${piece.id}|${move.to}`) : []
      retreat.push(...routes)
      if (piece && !routes.length) eliminate_unit.push(id)
    }
    return { retreat, eliminate_unit }
  }
  const staged = ctx.mode === "ops" && !!ctx.stage
  const activation = !staged || ctx.stage === "activation"
  const movement = !staged || ctx.stage === "movement"
  const fighting = !staged || ctx.stage === "combat"
  const actions = fighting || ctx.mode === "sr" ? { done: 1 } : {}
  if (ctx.mode === "ops") {
    if (staged && activation) actions.end_activation = 1
    if (staged && movement) {
      const inCombatSpace = id => ctx.combatZones.includes(game.pieces.find(p => p.id === id)?.zone_id)
      if (!ctx.moved.some(inCombatSpace)) actions.end_movement = 1
      if (ctx.movingUnit && !inCombatSpace(ctx.movingUnit)) actions.end_unit = 1
      if (ctx.movingZone && !ctx.movingUnit) actions.end_move_space = 1
    }
    const zones = [...new Set(game.pieces.filter(piece => sideOf(piece, game) === side && troops(piece)).map(piece => piece.zone_id))]
    const activate = zones.filter(zone => canActivate(game, side, zone))
    if (activation) {
      actions.activate_move = activate
      actions.activate_combat = activate.filter(zone => map.legalMoves({ from: zone }).some(move => enemy(game, side, move.to).length))
    }
    if (movement) actions.move = []
    if (fighting) { actions.attack = []; actions.advance = [] }
    if (movement) for (const piece of game.pieces.filter(item => sideOf(item, game) === side && (ctx.movementBudget?.[item.id] || 0) > 0 &&
      (!staged || !ctx.finishedMoving.includes(item.id) && (ctx.groupMode || !ctx.movingUnit || ctx.movingUnit === item.id) &&
        (!ctx.movingZone || ctx.moveOrigins[item.id] === ctx.movingZone)))) {
      for (const move of map.legalMoves({ from: piece.zone_id, faction: piece.faction,
        closedRegions: closed(game), regionByZone: game.regionByZone, turnRestrictions: game.politics?.turnRestrictions })) {
        if (enemy(game, side, move.to).length || !stackAllowed(game, side, move.to, piece)) continue
        if (move.terrainCost > ctx.movementBudget[piece.id]) continue
        if (staged && ctx.combatZones.includes(move.to) && move.terrainCost >= ctx.movementBudget[piece.id]) continue
        actions.move.push(`${piece.id}|${move.to}`)
      }
    }
    if (fighting) for (const zone of ctx.combatZones) for (const move of map.legalMoves({ from: zone }))
      if (enemy(game, side, move.to).length && own(game, side, zone).length && !ctx.attackedTargets?.includes(move.to)) actions.attack.push(`${zone}|${move.to}`)
    if (fighting && ctx.advanceZone) for (const piece of (ctx.advanceUnits ? game.pieces.filter(p => ctx.advanceUnits.includes(p.id)) : own(game, side, ctx.advanceFrom)))
      if (stackAllowed(game, side, ctx.advanceZone, piece)) actions.advance.push(`${piece.id}|${ctx.advanceZone}`)
    if (staged && movement) movementSelection(game, side, actions)
    if (staged && fighting) combatSelection(game, side, actions)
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
  if (mode === "ops") Object.assign(game.actionContext, { stage: "activation", movingUnit: null, movingUnits: [], movingZone: null, moveOrigins: {}, finishedMoving: [], attackingUnits: [], attackedUnits: [], attackedTargets: [] })
  game.log.push(`${side} selected ${mode.toUpperCase()} (${cv} CV).`)
}
function finishBattle(game) {
  const battle = game.combat.battle, ctx = game.actionContext
  game.active = battle.attacker
  if (ctx.selectionMode) {
    ctx.attackedUnits.push(...battle.attackers)
    ctx.attackedTargets.push(battle.to)
    ctx.combatZones = ctx.combatZones.filter(zone => own(game, battle.attacker, zone).some(p => !ctx.attackedUnits.includes(p.id)))
    ctx.attackingUnits = []; ctx.attackTarget = null
  } else ctx.combatZones = ctx.combatZones.filter(zone => zone !== battle.from)
  if (!enemy(game, battle.attacker, battle.to).length) {
    ctx.advanceFrom = battle.from; ctx.advanceZone = battle.to
    if (ctx.selectionMode) ctx.advanceUnits = battle.attackers.filter(id => game.pieces.some(p => p.id === id))
  }
  game.combat.battle = null
}
function finishRetreatUnit(game, id, from) {
  const pending = game.combat.pendingRetreat
  if (!pending.unitIds) { // In-progress saves from the previous retreat protocol.
    game.combat.pendingRetreat = null
    game.active = game.actionContext.attackingSide
    game.actionContext.advanceZone = from
    return
  }
  pending.unitIds = pending.unitIds.filter(unitId => unitId !== id)
}
function finishLosses(game) {
  const battle = game.combat.battle
  if (game.combat.pendingLoss.group === "defender") {
    game.combat.pendingLoss = { group: "attacker", side: battle.attacker, remaining: battle.attackerLoss,
      total: battle.attackerLoss, units: battle.attackers }
    game.active = battle.attacker
  } else {
    game.combat.pendingLoss = null
    const survivors = battle.defenders.filter(id => game.pieces.some(p => p.id === id))
    if (!survivors.length) finishBattle(game)
    else {
      game.combat.pendingRetreat = { side: battle.defender, unitIds: survivors }
      game.actionContext.attackingSide = battle.attacker
      game.active = battle.defender
      game.log.push(`• ${battle.defender} must resolve retreats from ${location(battle.to)}.`)
    }
  }
}
function perform(game, side, verb, arg) {
  const ctx = game.actionContext
  if (verb === "select_move_space") {
    ctx.movingZone = arg; ctx.groupMode = true
  } else if (verb === "select_move") {
    ctx.groupMode = true
    const index = ctx.movingUnits.indexOf(arg)
    if (index >= 0) {
      ctx.movingUnits.splice(index, 1)
      if (ctx.groupStarted) ctx.finishedMoving.push(arg)
    } else ctx.movingUnits.push(arg)
    ctx.movingUnit = ctx.movingUnits[0] || null
    if (ctx.movingUnit) ctx.movingZone = ctx.moveOrigins[ctx.movingUnit]
    else if (ctx.groupStarted) perform(game, side, "end_unit")
  } else if (verb === "move_stack") {
    const selected = ctx.movingUnits.slice()
    for (const id of selected) perform(game, side, "move", `${id}|${arg}`)
    ctx.movingUnits = selected; ctx.movingUnit = selected[0]; ctx.groupStarted = true
  } else if (verb === "select_attacker") {
    ctx.selectionMode = true
    const index = ctx.attackingUnits.indexOf(arg)
    if (index >= 0) ctx.attackingUnits.splice(index, 1)
    else ctx.attackingUnits.push(arg)
  } else if (verb === "choose_attack_target") {
    ctx.attackTarget = arg
  } else if (verb === "cancel_attack") {
    ctx.attackTarget = null; ctx.attackingUnits = []
  } else if (verb === "confirm_attack") {
    const unit = game.pieces.find(p => p.id === ctx.attackingUnits[0])
    perform(game, side, "attack", `${unit.zone_id}|${ctx.attackTarget}`)
  } else if (verb === "end_advance") {
    ctx.advanceZone = null; ctx.advanceUnits = []
  } else if (verb === "take_loss") {
    const unit = game.pieces.find(p => p.id === arg)
    unit.steps = (unit.steps ?? 1) - 1
    game.combat.pendingLoss.remaining--
    game.log.push(`• ${side} assigned one loss to ${unit.name} at ${location(unit.zone_id)} (${unit.steps} steps left).`)
    if (unit.steps <= 0) {
      game.pieces = game.pieces.filter(p => p.id !== arg)
      game.log.push(`• Eliminated ${unit.name} at ${location(unit.zone_id)}.`)
    } else unit.status = "reduced"
  } else if (verb === "done_losses") {
    game.log.push(`• ${side} confirmed combat losses.`)
    finishLosses(game)
  } else if (verb === "done_retreat") {
    game.combat.pendingRetreat = null
    finishBattle(game)
  } else if (verb === "eliminate_unit") {
    const unit = game.pieces.find(p => p.id === arg)
    game.pieces = game.pieces.filter(p => p.id !== arg)
    game.log.push(`• ${side} eliminated ${unit.name} at ${location(unit.zone_id)} because no legal retreat was available.`)
    finishRetreatUnit(game, arg, unit.zone_id)
  } else if (verb === "end_activation") {
    ctx.stage = "movement"
    game.log.push(`${side} finished activation; movement begins.`)
  } else if (verb === "end_movement") {
    ctx.stage = "combat"; ctx.movingUnit = ctx.movingZone = null
    if (ctx.movingUnits) ctx.movingUnits = []
    ctx.moveZones = []
    game.log.push(`${side} finished all movement; combat begins.`)
  } else if (verb === "end_unit") {
    ctx.finishedMoving.push(...(ctx.groupMode ? ctx.movingUnits : [ctx.movingUnit])); ctx.movingUnit = null
    if (ctx.movingUnits) ctx.movingUnits = []
    ctx.groupStarted = false
    const remaining = legal(game, side)
    if (!(remaining.move?.length || remaining.select_move?.length)) {
      for (const [id, zone] of Object.entries(ctx.moveOrigins))
        if (zone === ctx.movingZone && !ctx.finishedMoving.includes(id)) ctx.finishedMoving.push(id)
      ctx.moveZones = ctx.moveZones.filter(zone => zone !== ctx.movingZone)
      ctx.movingZone = null
    }
  } else if (verb === "end_move_space") {
    for (const [id, zone] of Object.entries(ctx.moveOrigins))
      if (zone === ctx.movingZone && !ctx.finishedMoving.includes(id)) ctx.finishedMoving.push(id)
    ctx.moveZones = ctx.moveZones.filter(zone => zone !== ctx.movingZone)
    ctx.movingZone = null
  } else if (verb === "activate_move" || verb === "activate_combat") {
    const cost = activationCost(game, side, arg)
    ctx.remainingCV -= cost
    game.log.push(`${side} activated ${location(arg)} for ${verb === "activate_move" ? "movement" : "combat"} (${cost} CV, ${ctx.remainingCV} left).`)
    ctx.activated.push(arg)
    ctx[verb === "activate_move" ? "moveZones" : "combatZones"].push(arg)
    if (verb === "activate_move") for (const piece of own(game, side, arg)) {
      if (ctx.stage) ctx.moveOrigins[piece.id] = arg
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
      if (ctx.stage) { ctx.movingUnit = id; ctx.movingZone = ctx.moveOrigins[id] }
      const cost = movementCost(game, { ...piece, zone_id: from }, to)
      ctx.moved.push(id); ctx.movementBudget[id] -= cost
      game.log.push(`• ${piece.name} spent ${cost} movement points (${ctx.movementBudget[id]} left).`)
    }
    if (verb === "advance") {
      if (ctx.selectionMode) { ctx.advanceUnits = ctx.advanceUnits.filter(unit => unit !== id); if (!ctx.advanceUnits.length) ctx.advanceZone = null }
      else ctx.advanceZone = null
      capture(game, side, to)
    }
    if (verb === "retreat") finishRetreatUnit(game, id, from)
    if (verb === "move" && piece.supplied !== false && piece.supplyStatus !== "out") capture(game, side, to)
  } else if (verb === "attack") {
    const [from, to] = arg.split("|")
    controlAttackedMajorPowers(game, side, to)
    const attackers = ctx.selectionMode ? game.pieces.filter(p => ctx.attackingUnits.includes(p.id)) : own(game, side, from)
    const defenders = enemy(game, side, to)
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
    game.combatLog ??= []
    game.combatLog.push({ from, to, attackerRollRaw, defenderRollRaw, attackerRoll, defenderRoll,
      attackerCM, defenderCM, attackerDRM: drm.attacker, defenderDRM: drm.defender,
      attackerStrength, defenderStrength, attackerShift, defenderShift, attackerColumn, defenderColumn, defenderLoss, attackerLoss })
    const defender = side === "RED" ? "WHITE" : "RED"
    game.combat = { battle: { from, to, attacker: side, defender, attackerLoss, defenderLoss,
      attackers: attackers.map(p => p.id), defenders: defenders.map(p => p.id) },
      pendingLoss: { group: "defender", side: defender, total: defenderLoss, remaining: defenderLoss, units: defenders.map(p => p.id) } }
    game.active = defender
  }
}
module.exports = { legal, begin, perform }
