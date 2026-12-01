"use strict"

const data = require("../data.js")
const { FACTIONS } = require("./factions.js")

const unitGroups = {
  R07: ["Cavalry corps 1", "Cavalry corps 2", "South Urals Army"],
  R13: ["RED corps 24", "RED corps 25", "RED corps 26", "CHEKA corps 1"],
  R16: ["Konarmiia Army 1", "Konarmiia corps 1", "51st Division", "Budyenny"],
  R17: ["Konarmiia Army 2", "Infantry brigade", "Cavalry corps 2", "Cavalry corps 3"],
  R18: ["Cavalry Army 3", "Cavalry Army 4", "Cavalry corps 3", "Ghai-Khan"],
  R20: ["Zhukov", "Steel Division"],
  R22: ["CHEKA RES", "14th Army", "CHEKA corps 2", "CHEKA corps 3"],
  R23: ["Kuban army"],
  R24: ["RED Ukraine Army 1", "RED Ukraine Army 2", "RED Ukraine Army 3"],
  R27: ["Moskva Army", "Petrograd Army"],
  R28: ["Turkistan Army 3", "Turkistan Army 4"],
  R46: ["Army 15", "RED Far East Army"],
  R47: ["Western Army"],
  R48: ["RED Mongolian Army"],
  W01: ["Siberian Army 3", "Kolchak"],
  W11: ["Wrangel"],
  W16: ["Khanzhin", "Urals Army", "West Army"],
  W18: ["VOL Cavalry Army 2", "AFSR Cavalry Corps 2"],
  W19: ["Shock Division", "Mai-Maevski", "Shkuro Wolves cavalry corps"],
  W20: ["Izhevsk Army"],
  W21: ["Siberian Army 4"],
  W22: ["Siberian Cossack Oren Army 2", "Siberian Cossack Oren Army 3"],
  W23: ["Prometheus 1"],
  W24: ["Finnish Army 3", "Finnish Army 4"],
  W27: ["NW Army 1", "NW Army 2", "NW corps 1", "NW corps 2", "Yudenich"],
  W28: ["NREF Army", "SBL Army", "Ironside"],
  W29: ["VDG Army 1", "VDG Army 2", "von der Goltz", "VDG corps 1", "VDG corps 2"],
  W38: ["RBEF Army 1"],
  W45: ["Haller Army 1", "Haller Army 2", "Haller Army 3"],
  W48: ["Kronstadt Army 1"],
  W51: ["Ungern Army"],
  W52: ["Antonov Army 1"]
}
const insurrectionCards = new Set(["R23", "W20", "W23", "W48", "W51", "W52"])
const greenCards = new Set(["R06", "R41", "W13"])
const protectedFactions = new Set(["Britain", "France", "USA", "Central Powers", "Japan", "China",
  "Poland", "Finland", "Makhno", "Green", "CHEKA"])
const switchCards = new Set(["R04", "R29", "W15", "W40"])
const forceCards = new Set(["R19", "R30", "W26"])
const lastRoundRestricted = new Set(["R06", "R23", "R40", "R41", "W13", "W20", "W23", "W41", "W48"])
const politicalOnly = new Set(["R54", "R55", "W54", "W55"])
const sideOf = code => code[0] === "R" ? "RED" : "WHITE"
const otherSide = side => side === "RED" ? "WHITE" : "RED"
const number = decision => decision.rolls?.[0] ?? 1

function ensure(game) {
  game.events ??= {}
  game.pieces ??= []
  game.politics ??= {}
  game.politics.fcm ??= {}
  game.politics.pit ??= {}
  game.politics.influence ??= { RED: {}, WHITE: {} }
  game.politics.turnRestrictions ??= {}
  game.action ??= { activations: 0, combatModifier: 0 }
  game.reinforcementTrack ??= { RED: 0, WHITE: 0 }
  game.replacementSteps ??= { RED: 0, WHITE: 0 }
  game.inFighting ??= { RED: { active: false }, WHITE: { active: false } }
  game.specialAssets ??= { RED: [], WHITE: [] }
  game.hands ??= { RED: [], WHITE: [] }
  game.discard ??= { RED: [], WHITE: [] }
}
function printedZone(number) {
  return data.spaces.find(space => space.printed_number === String(number))?.id || String(number)
}
function place(game, code, name, decision, extras = {}) {
  const side = sideOf(code)
  const printed = decision.targetSpace && /^\d+$/.test(String(decision.targetSpace)) ? String(decision.targetSpace) : null
  const zone_id = printed ? printedZone(printed) : decision.targetSpace || "reserve"
  const piece = { id: `${code}-${name}-${game.pieces.length + 1}`, name, side,
    camp: side, faction: extras.faction || side, type: extras.type || (/corps/i.test(name) ? "corps" : "army"),
    zone_id, sourceEvent: `action-${side.toLowerCase()}-${code.slice(1)}`, ...extras }
  if (printed) piece.printed_number = printed
  game.pieces.push(piece)
  rememberDeployment(game, piece)
  return piece
}
function rememberDeployment(game, piece) {
  if (!piece.sourceEvent) return
  game.deployedReinforcements ??= {}
  game.deployedReinforcements[`${piece.sourceEvent}:${piece.name}`] = true
}
function shiftFCM(game, faction, delta) {
  game.politics.fcm[faction] ??= { control: "NEUTRAL", position: 0 }
  const current = game.politics.fcm[faction].position
  const initial = { RED_CONTROL: -2, RED_INFLUENCE: -1, NEUTRAL: 0, WHITE_INFLUENCE: 1, WHITE_CONTROL: 2 }[current] ?? (Number(current) || 0)
  game.politics.fcm[faction].position = Math.max(-2, Math.min(2, initial + delta))
}
function shiftPIT(game, track, delta) {
  game.politics.pit[track] ??= { value: 0 }
  game.politics.pit[track].value += delta
}
function repairUnits(game, decision, limit = 2) {
  for (const id of (decision.unitIds || []).slice(0, limit)) {
    const piece = game.pieces.find(item => item.id === id)
    if (piece?.status === "reduced" && piece.supplied === true) piece.status = "full"
  }
}
function placePartisans(game, code, quantity, decision) {
  for (let i = 0; i < quantity; i++) place(game, code, `${sideOf(code)} Far East partisan ${i + 1}`,
    decision, { faction: "Far East", type: "partisan" })
}
function placeGreens(game, code, decision) {
  if (number(decision) !== 1) return
  const candidates = data.spaces.filter(space => space.kind === "space" && !space.vc &&
    !game.pieces.some(piece => piece.zone_id === space.id))
  for (let i = 0; i < 4; i++) {
    const piece = place(game, code, `Green ${i + 1}`, { targetSpace: candidates[i]?.id || `green-reserve-${i + 1}` },
      { faction: "Green", side: "GREEN", camp: "GREEN", type: "green", region: decision.region })
    piece.side = piece.camp = "GREEN"
  }
}
function forceAttack(game, code, decision) {
  game.action.forcedAttacks ??= []
  for (const zone_id of decision.targetSpaces || [decision.targetSpace || "zone-002"])
    game.action.forcedAttacks.push({ zone_id, minimumRemainingSteps: 1, sourceEvent: code })
}
function switchSide(game, code, decision) {
  const target = game.pieces.find(piece => piece.id === decision.targetUnit)
  if (!target || protectedFactions.has(target.faction)) return
  const zone_id = target.zone_id
  game.pieces = game.pieces.filter(piece => piece !== target)
  place(game, code, "Switch Side Army", { targetSpace: zone_id }, { faction: sideOf(code) })
  place(game, code, "Switch Side corps", { targetSpace: zone_id }, { faction: sideOf(code), type: "corps" })
}
function repairAssets(game, code, decision) {
  const side = sideOf(code)
  let allowance
  if (code === "W53") allowance = Math.ceil((game.ports || []).filter(port => port.control === "WHITE").length / 2)
  else allowance = 1 + FACTIONS.filter(faction => faction.category === "republic" && game.politics.fcm[faction.id]?.control === "RED").length
  for (const asset of game.specialAssets[side]) {
    if (allowance <= 0) break
    if (decision.assetIds?.length && !decision.assetIds.includes(asset.id)) continue
    if (code === "W53" && !(game.ports || []).some(port => port.control === "WHITE" && port.area === asset.area)) continue
    if (asset.status === "damaged") { asset.status = "full"; allowance-- }
  }
}
function grantOffensive(game, code) {
  const red = code[0] === "R"
  const elite = code.endsWith("33")
  const basic = code === "R31"
  game.action.activations += basic ? 4 : 5
  game.action.combatModifier = elite ? 2 : 1
  game.action.rsCostAtPhaseEnd = basic ? 0 : elite ? 2 : 1
  game.action.repairsAfterCombat = elite ? 2 : 1
  game.action.repairEligibility = "attacked_this_round"
  game.action.offensiveSide = red ? "RED" : "WHITE"
}
function damageStack(game, decision) {
  const targetSpace = decision.targetSpace || "zone-002"
  const candidate = game.pieces.find(piece => piece.zone_id === targetSpace && piece.steps > 0)
  if (candidate && number(decision) <= 3) candidate.steps--
}
function canPlay(code, game, decision = {}) {
  if (politicalOnly.has(code)) return game.phase === "politics" && decision.mode !== "event"
  const rounds = data.turns[game.turn - 1]?.actionRounds || 6
  if (lastRoundRestricted.has(code) && game.actionRound >= rounds - 1) return false
  if (switchCards.has(code) && decision.target &&
    (!decision.target.adjacent || protectedFactions.has(decision.target.faction))) return false
  if (["R30", "W26"].includes(code) && decision.target &&
    ["Czech Legion", "Socialist Revolutionaries"].includes(decision.target.faction) && !decision.target.controlled) return false
  if (["R08", "W12"].includes(code) && decision.unitIds?.length &&
    decision.unitIds.some(id => { const unit = game.pieces?.find(piece => piece.id === id); return !unit || unit.status !== "reduced" || !unit.supplied })) return false
  if (code === "W24") return !game.playedCards?.RED?.["action-red-34"] &&
    !game.pieces?.some(piece => /Kolchak/i.test(piece.name))
  if (code === "W38") return !!game.playedCards?.WHITE?.["action-white-28"] &&
    game.politics?.fcm?.Britain?.control === "WHITE" &&
    (game.control?.[data.spaces.find(space => space.name === "Astrakhan")?.id] === "WHITE" ||
      game.politics?.fcm?.Transcaucasia?.control === "WHITE") &&
    (game.vcMarkers?.WHITE || 0) > (game.vcMarkers?.RED || 0) &&
    !game.playedCards?.RED?.["action-red-38"]
  if (code === "W46") return (game.politics?.polandOutsideVCs?.length || 0) >= 2
  if (code === "W07" && decision.branch === "vdg")
    return ["WHITE", "WHITE_INFLUENCE", "NEUTRAL"].includes(game.politics?.fcm?.["Central Powers"]?.position)
  if (code === "W34") return !!game.playedCards?.WHITE?.["action-white-24"] &&
    game.politics?.fcm?.Finland?.control === "WHITE" && !game.playedCards?.RED?.["action-red-34"]
  if (game.events?.blockedNextActionEvent?.[sideOf(code)] === `action-${sideOf(code).toLowerCase()}-${code.slice(1)}`) return false
  return true
}
function politicalValue(code, _game, decision = {}) {
  if (code.endsWith("54")) return 1
  if (!code.endsWith("55")) throw new Error("This card has no political bid value")
  const die = number(decision)
  return die <= 3 ? 1 : die <= 5 ? 2 : 3
}

function apply(game, code, decision = {}) {
  ensure(game)
  const side = sideOf(code), enemy = otherSide(side), die = number(decision)
  if (politicalOnly.has(code)) throw new Error("Political-only card cannot resolve as an action event")
  if (unitGroups[code] && !(code === "R24" && decision.branch === "political") &&
    !["W11", "W20", "W23", "W48", "W51", "W52"].includes(code))
    for (const name of unitGroups[code])
      place(game, code, name, decision, insurrectionCards.has(code) ? { type: "insurrection" } : {})
  if (greenCards.has(code)) placeGreens(game, code, decision)
  if (switchCards.has(code)) switchSide(game, code, decision)
  if (forceCards.has(code)) forceAttack(game, code, decision)

  switch (code) {
    case "R01": case "R02": case "R03": {
      const index = Number(code.slice(1))
      if (decision.branch === "armies") {
        place(game, code, `People's Army ${index * 2 - 1}`, decision)
        place(game, code, `People's Army ${index * 2}`, decision)
        game.events.blockedNextActionEvent ??= {}
        game.events.blockedNextActionEvent.RED = { R01: "action-red-24", R02: "action-red-44", R03: "action-red-20" }[code]
      } else if (decision.branch === "political") {
        const faction = ["Ukraine", "Poland", "Estonia"][index - 1]
        game.politics.fcm[faction].eligibleControl = "RED"
        if (code === "R02") {
          if (die === 1) shiftFCM(game, "Poland", -1)
          if (die >= 5) shiftFCM(game, "Ukraine", 1)
        } else if (code === "R01") {
          if (die <= 4) shiftFCM(game, "Ukraine", -1)
          if (die === 6) shiftFCM(game, "Poland", 1)
        } else if (die <= 3) shiftFCM(game, "Estonia", -1)
      }
      break
    }
    case "R05": case "R09": case "W02": case "W21": shiftPIT(game, "Socialist Revolutionaries", 1); break
    case "W06": if (die === 1) shiftPIT(game, "Socialist Revolutionaries", -1); break
    case "R08": case "R50": case "W12": case "W50": repairUnits(game, decision); break
    case "R10": case "R11": case "W03": case "W09": game.reinforcementTrack[side]++; break
    case "R12": case "W14": if (!game.options?.no_in_fighting) game.inFighting[enemy].startsTurn = game.turn + 1; break
    case "R14": case "W25": if (die <= 2) placePartisans(game, code, 3, decision); else game.action.activations += 3; break
    case "R15": case "W10":
      for (const faction of ["West Ukraine", "Astrakhan", "Transcaucasia"])
        game.politics.fcm[faction].eligibleControl = side
      game.action.activations += side === "RED" ? 1 : 2
      break
    case "R19": case "R30": case "W26": game.action.activations += code === "W26" ? 0 : 2; break
    case "R21": {
      const republics = FACTIONS.filter(f => f.category === "republic" && game.politics.fcm[f.id]?.control === "RED").length
      for (let i = 0, count = republics + (game.politics.fcm.Ukraine?.control === "RED" ? 1 : 0); i < count; i++)
        place(game, code, `Republic Army ${i + 1}`, decision)
      break
    }
    case "R24":
      if (decision.branch === "political") {
        game.politics.fcm.Ukraine.eligibleControl = "RED"
        shiftFCM(game, "Ukraine", -1)
        shiftFCM(game, "Poland", 1)
        shiftPIT(game, "Ukraine", 1)
      }
      break
    case "R25": {
      const vdg = game.pieces.find(piece => piece.id === "vdg" || piece.faction === "VDG")
      if (vdg && die <= 3) { vdg.side = "GREEN"; vdg.camp = "GREEN" }
      break
    }
    case "W41": {
      const makhno = game.pieces.find(piece => piece.id === "makhno" || piece.faction === "Makhno")
      if (makhno && die <= 3) { makhno.side = "WHITE"; makhno.camp = "WHITE" }
      game.events.makhnoControlExpiresAt = "end_of_action_phase"
      break
    }
    case "R26": case "W35": {
      if (die <= 3 && game.hands[enemy].length) {
        const index = Math.max(0, Math.min(game.hands[enemy].length - 1, decision.randomIndex || 0))
        const [discarded] = game.hands[enemy].splice(index, 1)
        game.discard[enemy].push(discarded)
      }
      break
    }
    case "R31": case "R32": case "R33": case "W32": case "W33": grantOffensive(game, code); break
    case "R34": case "R38": case "R40":
      game.politics.turnRestrictions.noFactionActivation = {
        whiteAttemptSuccessMaxDie: 2, spendsActivationOnFailure: true,
        releasedByRedAttackOrHomeEntry: true, sourceEvent: code
      }
      if (code === "R34") game.events.additionalAlliedRsPerPhase = 0
      if (code === "R40") game.politics.turnRestrictions.redFactionRSBlocked = true
      break
    case "R35": {
      for (const piece of game.pieces.filter(item => /^Far East WHITE/.test(item.name)).slice(0, 3))
        piece.side = piece.camp = "GREEN"
      break
    }
    case "R36": case "W36": game.events.japanAtWar = true; break
    case "R37": case "W30": {
      const multiplier = code === "R37" ?
        ["Omsk", "Perm", "Ekaterinburg", "Rostov", "Novorossiysk"].filter(name =>
          game.control?.[data.spaces.find(space => space.name === name)?.id] === "RED").length :
        ["Britain", "France", "USA"].filter(name => game.politics.fcm[name]?.control === "WHITE").length
      const total = Math.min(9, game.specialAssets[side].length + Math.max(0, die * multiplier))
      while (game.specialAssets[side].length < total)
        game.specialAssets[side].push({ id: `${code}-asset-${game.specialAssets[side].length + 1}`, status: "full", sourceEvent: code })
      break
    }
    case "R39": case "W39": game.inFighting.WHITE.active = false; break
    case "R42": case "W42":
      game.events.southeastOpenFor ??= {}
      game.events.southeastOpenFor[side] = true
      if (code === "R42" && game.politics.fcm.Turkistan?.control === "RED") place(game, code, "RED Turkistan Army", decision)
      if (code === "W42") game.action.activations += 2
      break
    case "R43":
      for (const faction of FACTIONS.filter(item => item.category === "republic"))
        if ((decision.rollsByFaction?.[faction.id] ?? die) <= 2)
          game.politics.influence.RED[faction.id] = (game.politics.influence.RED[faction.id] || 0) + 2
      break
    case "R44": shiftFCM(game, "Poland", -1); shiftFCM(game, "Ukraine", 1); break
    case "W44": shiftFCM(game, "Poland", 1); shiftFCM(game, "Ukraine", -1); shiftPIT(game, "Poland", 1); break
    case "R45": case "W47":
      game.turnRestrictions ??= {}
      game.turnRestrictions.leaderRatingModifier ??= {}
      game.turnRestrictions.leaderRatingModifier[enemy] = -1
      if (code === "R45") game.action.activations++
      break
    case "R49": case "W53": repairAssets(game, code, decision); break
    case "R51": case "R52": damageStack(game, decision); break
    case "R53": case "W49": game.politics.turnRestrictions.noReplacementsFor = enemy; break
    case "W01": {
      game.events.whiteAlliedRsPerTurn = ["Britain", "France", "USA"].filter(name =>
        game.politics.fcm[name]?.control === "WHITE").length
      break
    }
    case "W04":
      if (decision.branch === "czech") {
        game.politics.fcm["Czech Legion"] ??= { control: "NEUTRAL" }
        game.politics.fcm["Czech Legion"].control = "WHITE"
        game.politics.fcm["Czech Legion"].locked = true
      } else { shiftFCM(game, "Finland", 1); game.politics.fcm.Finland.eligibleControl = "WHITE" }
      break
    case "W05": case "W17": shiftFCM(game, "Ukraine", 1); break
    case "W07": shiftFCM(game, decision.branch === "vdg" ? "Lithuania" : "Estonia", decision.branch === "vdg" ? -1 : 1); break
    case "W08":
      game.events.westernAlliesActivatable = true
      for (const name of ["Britain", "France", "USA"]) {
        game.politics.fcm[name] ??= { control: "NEUTRAL" }
        game.politics.fcm[name].locked = true
      }
      break
    case "W11": {
      const cities = ["Astrakhan", "Tsaritsyn"].filter(name =>
        game.control?.[data.spaces.find(space => space.name === name)?.id] === "WHITE").length +
        (game.politics.fcm.Transcaucasia?.control === "WHITE" ? 1 : 0)
      if (cities >= 1) place(game, code, "Wrangel", decision, { type: "leader" })
      if (cities >= 2) place(game, code, "VOL Army 4", decision)
      if (cities >= 3) game.replacementSteps.WHITE += 3
      break
    }
    case "W24": game.events.permitFinlandWhiteControl = true; break
    case "W20":
      if ([1, 3, 4].includes(die)) place(game, code, "Izhevsk Army", { targetSpace: "635" }, { type: "insurrection" })
      if ([2, 3, 4].includes(die)) place(game, code, "Karelian Army", { targetSpace: "124" }, { type: "insurrection" })
      break
    case "W23":
      if (die <= 5) place(game, code, "Prometheus 1", { targetSpace: "705" }, { type: "insurrection" })
      break
    case "W31": game.events.additionalAlliedRsPerPhase = ["Britain", "USA"].filter(name =>
      game.politics.fcm[name]?.control === "WHITE").length
      break
    case "W34":
      game.events.finlandRussiaBorderOpen = true
      for (const name of ["Estonia", "Latvia", "Lithuania"])
        if ((decision.rollsByFaction?.[name] ?? 6) === 1)
          game.politics.influence.WHITE[name] = (game.politics.influence.WHITE[name] || 0) + 1
      break
    case "W37": {
      for (const name of ["Estonia", "Latvia", "Lithuania"])
        if (game.politics.fcm[name]?.control === "WHITE") {
          place(game, code, `${name} 2nd Army`, decision, { faction: name })
          place(game, code, `${name} 2nd corps`, decision, { faction: name, type: "corps" })
        }
      break
    }
    case "W43": game.action.activations += 2; break
    case "W46": game.events.polishPeaceRollEachLogistics = true; break
    case "W48":
      if (die <= 2 || die >= 5) place(game, code, "Kronstadt Army 1", { targetSpace: "123" }, { type: "insurrection" })
      if (die >= 3) place(game, code, "Kronstadt Army 2", { targetSpace: "123" }, { type: "insurrection" })
      break
    case "W51":
      place(game, code, "Ungern Army", { targetSpace: "906" }, { type: "insurrection" })
      if (die >= 4) placePartisans(game, code, die === 6 ? 2 : 1, { targetSpace: "906" })
      break
    case "W52":
      if (die <= 2 || die >= 5) place(game, code, "Antonov Army 1", { targetSpace: "520" }, { type: "insurrection" })
      if (die >= 3) place(game, code, "Antonov Army 2", { targetSpace: "520" }, { type: "insurrection" })
      if (die >= 5) place(game, code, "Tokmakov", { targetSpace: "520" }, { type: "leader" })
      break
    default: break
  }
  if (code === "R09") game.events.cpWithdrawalAtTurnEnd = true
  return game
}

const events = new Map()
for (const card of data.cardFaces.filter(card => card.category === "action")) {
  const code = `${card.side === "RED" ? "R" : "W"}${String(card.number).padStart(2, "0")}`
  const kind = forceCards.has(code) ? "forced_attack" : insurrectionCards.has(code) ? "insurrection" :
    greenCards.has(code) ? "green" : politicalOnly.has(code) ? "political_bid" : "event"
  events.set(card.id, {
    id: card.id, kind, source_ref: card.source_ref,
    canPlay: (game, decision) => canPlay(code, game, decision),
    apply: (game, decision) => apply(game, code, decision),
    politicalValue: (game, decision) => politicalValue(code, game, decision)
  })
}
function getActionEvent(id) { return events.get(id) || null }
function defaultDecision(game, id) {
  const event = getActionEvent(id)
  if (!event) return null
  const card = data.cardFaces.find(face => face.id === id)
  const code = `${card.side === "RED" ? "R" : "W"}${String(card.number).padStart(2, "0")}`
  const side = card.side, enemy = otherSide(side)
  const base = Object.keys(game.control || {}).sort().find(zone => game.control[zone] === side) ||
    game.pieces?.find(piece => piece.side === side || piece.camp === side)?.zone_id
  const decision = { targetSpace: base || "reserve" }
  if (["R01", "R02", "R03", "R24"].includes(code)) decision.branch = "armies"
  if (["R14", "W25", "R35"].includes(code)) decision.branch = "partisans"
  if (["W04", "W05", "W07", "W17"].includes(code))
    decision.branch = code === "W04" ? "finland" : code === "W07" ? "yudenich" : "kyiv"
  if (switchCards.has(code) || forceCards.has(code) || ["R51", "R52"].includes(code)) {
    const target = game.pieces?.find(piece => piece.side === enemy && (piece.type === "army" || piece.steps > 0) &&
      !protectedFactions.has(piece.faction) && piece.zone_id)
    if (!target) return null
    decision.targetUnit = target.id
    decision.targetSpace = target.zone_id
    decision.targetSpaces = [target.zone_id]
    decision.sourceSpace = base
  }
  if (["R08", "R50", "W12", "W50"].includes(code)) {
    const units = game.pieces?.filter(piece => piece.side === side && piece.status === "reduced" && piece.supplied).slice(0, 2) || []
    if (units.length < 2) return null
    decision.unitIds = units.map(piece => piece.id)
  }
  if (["R49", "W53"].includes(code)) {
    const assets = game.specialAssets?.[side]?.filter(asset => asset.status === "damaged") || []
    if (!assets.length) return null
    decision.assetIds = assets.map(asset => asset.id)
  }
  if (code === "W46" && (game.politics?.polandOutsideVCs?.length || 0) < 2) return null
  return event.canPlay(game, decision) ? decision : null
}

function legalDecisions(game, id) {
  const base = defaultDecision(game, id)
  if (!base) return []
  const card = data.cardFaces.find(face => face.id === id)
  const code = `${card.side === "RED" ? "R" : "W"}${String(card.number).padStart(2, "0")}`
  const event = getActionEvent(id)
  let candidates = [base]
  if (["R01", "R02", "R03", "R24"].includes(code)) candidates = ["armies", "political"].map(branch => ({ ...base, branch }))
  if (["W04", "W07"].includes(code)) candidates = (code === "W04" ? ["finland", "czech"] : ["yudenich", "vdg"]).map(branch => ({ ...base, branch }))
  if (switchCards.has(code) || forceCards.has(code) || ["R51", "R52"].includes(code)) {
    const enemy = otherSide(card.side)
    const { isLegalStep } = require("./map.js")
    candidates = (game.pieces || []).filter(piece => piece.side === enemy && piece.type === "army" &&
      !protectedFactions.has(piece.faction) && (game.pieces || []).some(source => source.side === card.side &&
        isLegalStep({ from: source.zone_id, to: piece.zone_id, faction: source.faction })))
      .map(piece => ({ ...base, targetUnit: piece.id, targetSpace: piece.zone_id, targetSpaces: [piece.zone_id] }))
  }
  if (["R49", "W53"].includes(code)) candidates = (game.specialAssets?.[card.side] || [])
    .filter(asset => asset.status === "damaged" && (code !== "W53" || (game.ports || []).some(port => port.control === "WHITE" && port.area === asset.area)))
    .map(asset => ({ ...base, assetIds: [asset.id] }))
  if (["R08", "R50", "W12", "W50"].includes(code)) {
    const eligible = (game.pieces || []).filter(piece => piece.side === card.side && piece.status === "reduced" && piece.supplied === true)
    candidates = []
    for (let i = 0; i < eligible.length; i++) for (let j = i + 1; j < eligible.length; j++)
      candidates.push({ ...base, unitIds: [eligible[i].id, eligible[j].id] })
  }
  return candidates.filter(decision => event.canPlay(game, decision))
}

module.exports = { getActionEvent, defaultDecision, legalDecisions, rememberDeployment }
