"use strict"
const data = require("./data.js")
const core = require("./lib/pog-core.js")
const cards = require("./lib/cards.js")
const politics = require("./lib/politics.js")
const factions = require("./lib/factions.js")
const victory = require("./lib/victory.js")
const logistics = require("./lib/logistics.js")
const actionEvents = require("./lib/action-events.js")
const eventLog = require("./lib/event-log.js")
const campaignActions = require("./lib/campaign-actions.js")
const campaignMap = require("./lib/map.js")
const politicalChoices = require("./lib/political-choices.js")
const { normalizeOptions } = require("./lib/options.js")

const roles = ["RED", "WHITE"]
const scenarios = ["Campaign"]
const otherSide = side => side === "WHITE" ? "RED" : "WHITE"
const yearForTurn = turn => turn >= 10 ? 1920 : turn >= 4 ? 1919 : 1918
const phaseSequence = turn => turn <= 9 ? ["preparation", "politics", "action", "logistics"] : ["preparation", "action", "logistics"]
const activeOrder = () => ["WHITE", "RED"]
function paperPieceType(name) {
  if (/army|^R?a(?:\d|\s*\()|\ba(?:\d|\s*\(|Group\b|KU\d|URR\b)|^\d+[AB]$/i.test(name)) return "army"
  if (/corps|^R?c(?:\d|FE|Murv)|^SRc\d|\bc(?:\d|[A-Z])/i.test(name)) return "corps"
  return "leader_or_asset"
}
function paperOpening() {
  const control = {}
  const pieces = []
  for (const placement of data.setup.campaign.placements) {
    if (placement.controller) control[placement.zone_id] = placement.controller
    placement.unitsRaw.split(",").map(unit => unit.trim()).filter(Boolean).forEach((printedToken, index) => {
      const type = paperPieceType(printedToken)
      pieces.push({ id: `paper-${placement.printedNumber}-${index + 1}`, name: printedToken,
        printedToken, camp: placement.controller, faction: placement.faction,
        zone_id: placement.zone_id, type, status: /wounded/i.test(printedToken) ? "wounded" : "full", source: placement.source })
    })
  }
  return { control, pieces }
}
function openingFactionMarkers() {
  const positions = {
    "Czech Legion": "WHITE_INFLUENCE", Britain: "WHITE_INFLUENCE", USA: "WHITE_INFLUENCE", Khiva: "WHITE_INFLUENCE",
    Belarus: "RED_INFLUENCE", Turkistan: "RED_INFLUENCE"
  }
  return Object.fromEntries(factions.FACTIONS.map(faction => [faction.id, { control: "NEUTRAL", position: positions[faction.id] || "NEUTRAL" }]))
}

function shuffleInGame(game, list) {
  const rng = core.createRng(game.seed)
  rng.shuffle(list)
  game.seed = rng.seed
}
function drawToHand(game, side, handSize) {
  while (game.hands[side].length < handSize) {
    if (!game.actionDecks[side].length) {
      const recycled = game.discard[side].splice(0)
      if (!recycled.length) break
      game.actionDecks[side].push(...recycled.map(id => {
        const card = cards.getCard(id)
        if (!card) return null
        const { handler, ...savedCard } = card
        return savedCard
      }).filter(Boolean))
      shuffleInGame(game, game.actionDecks[side])
      game.log.push(`• ${side} reshuffled ${recycled.length} discarded action cards into its draw pile.`)
    }
    const next = game.actionDecks[side].pop()
    if (!next) break
    game.hands[side].push(next.id)
    game.log.push(`• ${side} drew one action card (${game.hands[side].length}/${handSize} in hand).`)
  }
}
function prepareTurn(game, turn = game.turn) {
  const schedule = data.turns[turn - 1]
  if (!schedule) throw new RangeError("No such campaign turn")
  game.turn = turn
  game.phase = "preparation"
  game.actionRound = 0
  game.politics.bids = { RED: {}, WHITE: {} }
  game.politics.bidValues = { RED: {}, WHITE: {} }
  game.politics.specialAvailable = { RED: ["action-red-54", "action-red-55"], WHITE: ["action-white-54", "action-white-55"] }
  game.politics.revealed = false
  game.politics.effectUsed = { RED: false, WHITE: false }
  game.politics.turnRestrictions = {}
  game.politics.pendingNoAct = []
  game.politics.pendingFactionRS = []
  game.politics.pendingChoices = []
  game.politics.replacementSteps = { RED: 0, WHITE: 0 }
  game.politics.factionReplacementSteps = {}
  game.politics.pendingPreEffects = []
  game.politics.specialPrepared = false
  game.politics.effectsApplied = false
  game.politics.specialHandled = {}
  game.politics.negatedFactions = []
  game.repairUsed = { RED: 0, WHITE: 0 }
  game.log.push(`Turn ${turn}: ${schedule.season}; hand ${schedule.handSize}, ${schedule.actionRounds} action rounds.`)
  const year = yearForTurn(turn)
  for (const side of roles) {
    let added = 0
    for (const card of cards.eligibleActionCards(side, turn)) {
      if (card.era === year && !game.addedActionCards[side].includes(card.id)) {
        game.actionDecks[side].push(card)
        game.addedActionCards[side].push(card.id)
        added++
      }
    }
    shuffleInGame(game, game.actionDecks[side])
    if (added) game.log.push(`• Added ${added} ${year} action cards to the ${side} draw pile and shuffled it.`)
    const handSize = schedule.handSize - (turn <= 9 && game.options.political_mode === "rulebook_random_1_to_3" ? 1 : 0)
    while (game.hands[side].length > handSize) {
      game.discard[side].push(game.hands[side].pop())
      game.log.push(`• ${side} discarded one action card to reach its hand limit of ${handSize}.`)
    }
    drawToHand(game, side, handSize)
  }
  if ([6, 12].includes(turn)) {
    const rng = core.createRng(game.seed)
    const roll = rng.rollDie()
    game.seed = rng.seed
    game.weather = { mud: roll <= 2, roll }
    game.log.push(`• Turn ${turn} weather roll: ${roll} (${game.weather.mud ? "mud" : "no mud"}).`)
  } else game.weather = { mud: false, roll: null }
  game.resourceLedger[turn] = { RED: game.resources.RED, WHITE: game.resources.WHITE }
  game.vpLedger[turn] = game.vp
  return game
}

function setup(seed, scenario, inputOptions = {}) {
  if (!scenarios.includes(scenario)) throw new Error("Unknown scenario")
  const options = normalizeOptions(inputOptions)
  const opening = paperOpening()
  const game = {
    seed, scenario, options, turn: 1, phase: "preparation", state: "preparation",
    active: "WHITE", result: null, log: ["Triumph of Chaos — Campaign"], undo: [],
    hands: { RED: [], WHITE: [] }, actionDecks: { RED: [], WHITE: [] },
    addedActionCards: { RED: [], WHITE: [] }, discard: { RED: [], WHITE: [] },
    removed: { RED: [], WHITE: [] }, politicalAside: { RED: [], WHITE: [] },
    resources: { RED: 8, WHITE: 7 }, vcMarkers: { RED: 9, WHITE: 10 },
    supplySources: {
      RED: data.spaces.filter(space => ["RED", "BOTH"].includes(space.supply_source)).map(space => space.id),
      WHITE: data.spaces.filter(space => ["WHITE", "BOTH"].includes(space.supply_source)).map(space => space.id)
    }, supplyCoverage: "partial",
    control: opening.control, pieces: opening.pieces,
    strategicReserve: structuredClone(data.setup.campaign.strategicReserve),
    politics: { bids: { RED: {}, WHITE: {} }, polandOutsideVCs: [], fcm: openingFactionMarkers(),
      pit: {}, selected: [], revealed: false, effectUsed: { RED: false, WHITE: false } },
    vp: 0, resourceLedger: {}, vpLedger: {}, actionRound: 0, politicalBidIndex: 0,
    weather: { mud: false, roll: null }, setupAuthority: "paper_map_and_faq", setupCompleteness: "printed_placements_only"
  }
  if (options.optional_setup) {
    const candidates = game.pieces.filter(piece => ["army", "corps"].includes(piece.type))
    const losses = candidates.slice(0, Math.min(2, candidates.length)).map(piece => piece.id)
    for (const piece of candidates) if (losses.includes(piece.id)) {
      piece.status = "reduced"
      game.log.push(`• Optional setup reduced ${piece.name} at ${eventLog.location(piece.zone_id)}.`)
    }
    game.optionalSetup = { losses, secretACRecovery: { RED: [], WHITE: [] } }
  }
  if (options.leader_cards) game.leaderDeck = cards.buildDecks(options).leader
  return game
}

function visiblePolitics(game, viewer) {
  const { revealed } = game.politics
  const visible = politics.visiblePoliticalCards(game, viewer)
  const selected = (game.politics.selected || []).filter(card => visible.includes(card.id))
  const discard = {}
  for (const id of game.politicalDiscard || []) discard[politics.cardBox(cards.getCard(id))] = id
  return { bids: politics.visibleBids(game, viewer), fcm: game.politics.fcm, pit: game.politics.pit,
    revealed, selected: visible,
    table: { selected, discard, influence: revealed ? game.politics.influence : undefined } }
}
function availableActions(game) {
  if (game.phase === "political_choice") return politicalChoices.legal(game)
  if (game.phase === "preparation") return { next: 1 }
  if (game.phase === "logistics") {
    const repair = game.pieces.filter(piece => (piece.side || piece.camp) === game.active &&
      piece.status === "reduced" && piece.supplied !== false && (game.replacementSteps?.[game.active] || 0) > 0 &&
      (game.repairUsed?.[game.active] || 0) < (game.resources?.[game.active] || 0))
      .map(piece => piece.id)
    return repair.length ? { next: 1, repair } : { next: 1 }
  }
  if (game.phase === "politics") {
    const box = politics.BOXES[Math.floor(game.politicalBidIndex / 2)]
    if (!box) return { next: 1 }
    const specials = game.options.political_mode === "rulebook_random_1_to_3" ? [] : game.politics.specialAvailable?.[game.active] || []
    return { bid: [...game.hands[game.active], ...specials] }
  }
  if (game.phase === "political_select") {
    const pending = game.politics.selectionQueue?.[0]
    return { select_pc: politics.availableForSelection(game, pending.box) }
  }
  if (game.phase === "action") {
    if (game.actionContext) return campaignActions.legal(game, game.active)
    if (game.pendingEvent) return { event_choice: game.pendingEvent.decisions.map(decision => JSON.stringify(decision)) }
    const event = (game.hands?.[game.active] || []).flatMap(cardId => {
      return actionEvents.legalDecisions(game, cardId).length ? [cardId] : []
    })
    const hand = game.hands?.[game.active] || []
    const restricted = ["sr", "rs", "reinforcement"].includes(game.lastRoundMode?.[game.active]) &&
      game.lastRoundNumber?.[game.active] === game.actionRound - 1
    const actions = { pass: 1, event, ops: hand.slice(), sr: restricted ? [] : hand.slice(), rs: restricted ? [] : hand.slice() }
    if (!game.options.no_special_actions) actions.special = ["one_space_activation"]
    return actions
  }
  return {}
}
function legalActions(game) {
  const actions = availableActions(game)
  const previous = game.undo?.at(-1)
  if (previous && previous.active === game.active && previous.turn === game.turn &&
    previous.phase === game.phase && previous.actionRound === game.actionRound) actions.undo = 1
  return actions
}
function playerPrompt(game, current, visible) {
  const phases = { preparation: "准备阶段", politics: "政治竞价", political_select: "选择政治牌",
    political_choice: "政治牌结算", action: "行动阶段", logistics: "后勤阶段" }
  const heading = `第 ${game.turn} 回合 · ${phases[game.phase] || game.phase}`
  if (game.result) return `游戏结束：${game.result}`
  if (current !== game.active) return `${heading}：等待 ${game.active} 操作。`
  const a = visible.actions || {}, has = key => Array.isArray(a[key]) ? a[key].length > 0 : a[key] === 1
  const prefix = `${heading} · ${game.active}：`
  if (game.combat?.pendingLoss) {
    const loss = game.combat.pendingLoss
    return prefix + (has("take_loss")
      ? `请点击高亮单位承受损失，剩余 ${loss.remaining} / ${loss.total}；确认前可回退。`
      : "损失分配完毕，请点击“确认损失”继续；确认前可回退修改。")
  }
  if (has("eliminate_unit")) return prefix + "请逐个处理撤退；无合法退路的单位须由你点击移除。"
  if (has("done_retreat")) return prefix + "撤退处理完毕，请点击“确认撤退”；确认前可回退修改。"
  if (has("bid")) return prefix + `请选择一张行动牌，投入 ${visible.politicalBox} 政治区进行竞价；牌面在揭示前对对手保密。`
  if (has("select_pc")) return prefix + `请在政治牌区选择一张 ${visible.politicalBox} 政治牌。`
  if (has("retreat")) return prefix + "请选择需要撤退的单位，再点击高亮的撤退地点。"
  if (has("event_choice")) return prefix + "请为刚打出的事件选择目标单位、地点或效果；可用选项已高亮。"
  if (has("political_choice")) return prefix + "请选择高亮的政治效果目标，或使用顶栏的政治结算选项。"
  if (has("skip_choice")) return prefix + "当前政治效果没有可用目标，请点击 Skip unavailable choice 继续。"
  if (game.phase === "action" && game.actionContext) {
    const ctx = game.actionContext, remaining = ctx.remainingCV
    const names = ids => ids.map(id => game.pieces.find(p => p.id === id)?.name || id).join("、")
    if (ctx.attackTarget) return prefix + `使用 ${names(ctx.attackingUnits)} 攻击 ${eventLog.location(ctx.attackTarget)}？点击“攻击”才掷骰，也可回退或重新选择。`
    if (ctx.movingUnits?.length) {
      if (!has("end_unit")) return prefix + `正在结算 ${eventLog.location(ctx.movingZone)}：${names(ctx.movingUnits)}。当前位置已激活攻击，必须点击高亮目的地继续移出，不能在此停止。`
      return prefix + `正在结算 ${eventLog.location(ctx.movingZone)}：${names(ctx.movingUnits)}。${ctx.groupStarted ? "点击选中单位可让它停止移动；" : "可多选同堆叠单位一起移动；"}点击高亮目的地，或“停止队伍”。本堆叠结算完才能选择下一处。`
    }
    if (ctx.attackingUnits?.length) return prefix + `参战单位：${names(ctx.attackingUnits)}。可继续选择单位，然后点击高亮的攻击目标。`
    if (ctx.selectionMode && ctx.advanceZone) return prefix + "请选择本场战斗的幸存参战单位推进，或点击“结束推进”。"
    if (game.actionContext.stage === "activation") return prefix + `剩余 ${remaining} CV；请先完成所有移动/战斗地点的激活，再点击“结束激活”。提交前可点击“回退”。`
    if (ctx.stage === "movement" && ctx.movingZone && ctx.movingUnits) return prefix + `正在结算 ${eventLog.location(ctx.movingZone)}，请选择该堆叠剩余单位移动；不再移动则点击“完成本堆叠”。其他堆叠暂不可操作。`
    if (ctx.stage === "movement" && ctx.movingUnits && !ctx.moveZones.length) return prefix + "所有移动堆叠已结算，请点击“结束移动”进入攻击结算。"
    if (game.actionContext.stage === "movement") return prefix + (game.actionContext.movingUnit
      ? `请继续移动选中单位，或点击“结束该单位移动”；所有移动结束后点击“结束移动”。`
      : `还有 ${ctx.moveZones.length} 个移动堆叠待结算。点击一个移动标记，再选择一个或多个单位移动；完成本堆叠后才能选择下一处。`)
    if (game.actionContext.stage === "combat") return prefix + "点击攻击标记展开部队，选择参战单位，再点击高亮目标并确认攻击；完成后点击“提交行动”。掷骰后的结果不可回退。"
    if (game.actionContext.mode === "sr") return prefix + (has("redeploy")
      ? `剩余 ${remaining} CV；请选择可调动的单位，再点击高亮目的地；完成后点击“提交行动”。`
      : "没有可用的战略调动，请点击“提交行动”结束本牌。")
    const steps = []
    if (has("activate_move") || has("activate_combat")) steps.push("点击高亮地点，激活移动或战斗")
    if (has("move")) steps.push("选择已激活的单位，再点击高亮目的地移动")
    if (has("attack")) steps.push("选择战斗出发地，再点击高亮目标进攻")
    if (has("advance")) steps.push("选择单位并点击高亮地点进行战后推进")
    return prefix + `剩余 ${remaining} CV；${steps.length ? steps.join("；") + "；" : ""}完成后点击“提交行动”。`
  }
  if (game.phase === "action") return prefix + (has("ops")
    ? "请选择一张行动牌，再选择事件（Event）、行动（OPS）、战略调动（SR）或补充（RS）；也可点击 End action 结束本轮。"
    : "当前没有可打出的行动牌；请选择可用的特殊行动，或点击 End action 结束本轮。")
  if (game.phase === "logistics") return prefix + (has("repair")
    ? "点击高亮的减员单位进行补充，完成后点击 Continue。" : "补给与补充已处理，请点击 Continue 继续。")
  return prefix + "请点击 Continue 开始下一阶段。"
}
function view(game, current) {
  const result = {
    active: game.active, log: game.log,
    turn: game.turn, phase: game.phase, actionRound: game.actionRound, politicalBidIndex: game.politicalBidIndex,
    options: game.options, result: game.result, control: game.control, pieces: game.pieces,
    resources: game.resources, vcMarkers: game.vcMarkers, vp: game.vp,
    hand: roles.includes(current) ? game.hands?.[current] || [] : [],
    handCounts: { RED: game.hands?.RED?.length || 0, WHITE: game.hands?.WHITE?.length || 0 },
    politics: visiblePolitics(game, current), actionContext: game.actionContext || null,
    combatLog: game.combatLog || [], replacementSteps: game.replacementSteps || { RED: 0, WHITE: 0 },
    combat: game.combat || null,
    reinforcementTrack: game.reinforcementTrack, strategicReserve: game.strategicReserve,
    deployedReinforcements: game.deployedReinforcements, noAct: game.noAct
  }
  if (game.phase === "politics") result.politicalBox = politics.BOXES[Math.floor(game.politicalBidIndex / 2)]
  if (game.phase === "political_select") result.politicalBox = game.politics.selectionQueue[0]?.box
  if (current === game.active && game.result === null) result.actions = legalActions(game)
  result.prompt = playerPrompt(game, current, result)
  return result
}

function resolveLogistics(game) {
  game.log.push(`Turn ${game.turn} Logistics Phase.`)
  const rng = core.createRng(game.seed)
  if (game.supplySources) {
    const eliminated = []
    for (const side of roles) {
      if (!game.supplySources[side]?.length) continue
      const confirmedEdges = campaignMap.createMap().edges.filter(edge => edge.review_status === "confirmed_visual" &&
        edge.type !== "special_arrow" && game.control[edge.from] === side && game.control[edge.to] === side)
        .map(edge => [edge.from, edge.to])
      const graph = { sources: game.supplySources[side].filter(zone => game.control[zone] === side), confirmedEdges, limitedEdges: [] }
      for (const piece of game.pieces.filter(item => (item.side || item.camp) === side && ["army", "corps", "partisan", "insurrection"].includes(item.type))) {
        const traced = logistics.supplyStatus(graph, piece.zone_id)
        const status = traced === "out" && game.supplyCoverage !== "complete" ? "unknown" : traced
        if (status !== (piece.supplyStatus ?? "unknown"))
          game.log.push(`• ${piece.name} at ${eventLog.location(piece.zone_id)} supply: ${piece.supplyStatus ?? "unknown"} → ${status}.`)
        piece.supplyStatus = status
        if (status === "unknown") delete piece.supplied
        else piece.supplied = status === "full"
        if (logistics.resolveSupplyEffects({ status, attritionSupply: piece.attritionSupply }).attritionElimination) {
          eliminated.push(piece.id)
          game.log.push(`• Out-of-supply attrition removed ${piece.name} from ${eventLog.location(piece.zone_id)}.`)
        }
      }
    }
    if (eliminated.length) game.pieces = game.pieces.filter(piece => !eliminated.includes(piece.id))
  }
  for (const piece of game.pieces) {
    if (!["leader", "leader_or_asset"].includes(piece.type) || piece.status !== "wounded") continue
    const die = rng.rollDie()
    const recovered = logistics.leaderRecovers(die)
    if (recovered) piece.status = "full"
    game.log.push(`• ${piece.name} at ${eventLog.location(piece.zone_id)} rolled ${die} for recovery and ${recovered ? "recovered" : "remained wounded"}.`)
  }
  const republicRemoved = []
  for (const piece of game.pieces) {
    if (!piece.homeRegion || !piece.region || piece.homeRegion === piece.region) continue
    const die = rng.rollDie()
    const { eliminated } = logistics.resolveRepublicWrapUp({ faction: piece.faction, outsideHome: true, die })
    if (eliminated) republicRemoved.push(piece.id)
    game.log.push(`• ${piece.name} rolled ${die} outside its home region and ${eliminated ? "was removed from" : "remained at"} ${eventLog.location(piece.zone_id)}.`)
  }
  if (republicRemoved.length) game.pieces = game.pieces.filter(piece => !republicRemoved.includes(piece.id))
  const wrapUnits = game.pieces.filter(piece => {
    const name = piece.faction || ""
    return piece.type === "insurrection" || name === "Green" || ["Japan", "China", "Mongolia"].includes(name)
  }).map(piece => ({ id: piece.id,
    kind: piece.type === "insurrection" ? "insurrection" : piece.faction === "Green" ? "green" : "foreign",
    faction: piece.faction, camp: piece.camp, occupiesVC: !!data.spaces.find(space => space.id === piece.zone_id)?.vc }))
  const dice = {}
  if (game.turn >= 10 && wrapUnits.some(unit => unit.kind === "foreign")) dice.foreign = rng.rollDie()
  for (const unit of wrapUnits)
    if (unit.kind === "green" || unit.kind === "insurrection" && !unit.occupiesVC) dice[unit.id] = rng.rollDie()
  const removed = logistics.resolveWrapUp({ turn: game.turn, units: wrapUnits, dice }).removed
  if (dice.foreign !== undefined) game.log.push(`• Far East withdrawal check rolled ${dice.foreign}.`)
  for (const piece of game.pieces) {
    const place = eventLog.location(piece.zone_id)
    if (dice[piece.id] !== undefined)
      game.log.push(`• ${piece.name} rolled ${dice[piece.id]} for wrap-up and ${removed.includes(piece.id) ? "was removed from" : "remained at"} ${place}.`)
    else if (removed.includes(piece.id)) game.log.push(`• Far East withdrawal removed ${piece.name} from ${place}.`)
  }
  if (removed.length) {
    game.pieces = game.pieces.filter(piece => !removed.includes(piece.id))
  }
  if (game.events?.polishPeaceRollEachLogistics && !game.politics.polishPeace?.settled) {
    const die = rng.rollDie()
    const rolls = [`Rolled ${die} against ${game.politics.polandOutsideVCs?.length ?? 0} Polish VCs outside Poland.`]
    eventLog.resolve(game, "W46 Polish Peace check.", () => {
      victory.resolvePolishPeace(game, { trigger: "WHITE_AC46", die })
    }, rolls)
  }
  if (game.events?.cpWithdrawalAtTurnEnd && !game.events.cpWithdrawn) {
    const sr = game.pieces.filter(piece => piece.faction === "Socialist Revolutionaries")
    const diceByName = Object.fromEntries(sr.map(piece => [piece.name, rng.rollDie()]))
    const outcome = factions.resolveSRWithdrawal({ units: sr.map(piece => piece.name), dice: diceByName })
    game.log.push("Socialist Revolutionary withdrawal resolved.")
    for (const piece of sr) {
      const oldSide = piece.side ?? piece.camp
      if (outcome.RED.includes(piece.name)) piece.side = piece.camp = "RED"
      else if (outcome.WHITE.includes(piece.name)) piece.side = piece.camp = "WHITE"
      const place = eventLog.location(piece.zone_id)
      const die = diceByName[piece.name]
      if (outcome.eliminated.includes(piece.name)) game.log.push(`• ${piece.name} rolled ${die} and was removed from ${place}.`)
      else if (oldSide !== piece.side) game.log.push(`• ${piece.name} rolled ${die} and switched to ${piece.side} at ${place}.`)
      else game.log.push(`• ${piece.name} rolled ${die} and stayed with ${oldSide} at ${place}.`)
    }
    game.pieces = game.pieces.filter(piece => !outcome.eliminated.includes(piece.name))
    game.events.cpWithdrawn = true
  }
  if (game.politics.polishPeace?.redVPPerTurn) {
    game.vp -= game.politics.polishPeace.redVPPerTurn
    game.log.push(`• Polish Peace awarded RED ${game.politics.polishPeace.redVPPerTurn} VP (net WHITE VP: ${game.vp}).`)
  }
  if (game.options.white_tide && game.turn === 2 && (game.redHomeVCs || ["zone-001", "zone-078"]).some(zone => game.control[zone] === "WHITE") &&
    game.vcMarkers.WHITE > game.vcMarkers.RED && !game.whiteTideQualified) {
    game.whiteTideQualified = true
    game.log.push("• WHITE Tide qualified.")
  }
  if (game.whiteTideQualified && !game.whiteTideLost && (game.vcMarkers.WHITE < game.vcMarkers.RED || game.events?.wrangelEliminated)) {
    game.whiteTideLost = true
    game.log.push("• WHITE Tide ended.")
  }
  game.vp += (game.vcMarkers.WHITE || 0) - (game.vcMarkers.RED || 0)
  game.log.push(`• Scored victory cities: WHITE ${game.vcMarkers.WHITE || 0}, RED ${game.vcMarkers.RED || 0} (net WHITE VP: ${game.vp}).`)
  if (game.events?.whiteAlliedRsPerTurn || game.events?.additionalAlliedRsPerPhase) {
    game.replacementSteps ??= { RED: 0, WHITE: 0 }
    for (const steps of [game.events.whiteAlliedRsPerTurn, game.events.additionalAlliedRsPerPhase]) if (steps) {
      game.replacementSteps.WHITE += steps
      game.log.push(`• WHITE gained ${steps} Allied replacement steps (${game.replacementSteps.WHITE} available).`)
    }
  }
  game.seed = rng.seed
  game.resourceLedger[game.turn] = { ...game.resources }
  game.vpLedger[game.turn] = game.vp
  if (game.earlyVictoryContext) {
    const early = victory.earlyVictory({ ...game.earlyVictoryContext, vp: game.vp })
    if (early.winner) {
      victory.declareVictory(game, early.winner, `Automatic victory at turn ${game.turn}.`)
      return
    }
  }
  if (game.turn === 16) {
    const ukrainianVCs = data.spaces.filter(space => space.vc === "UKRAINE" && game.control[space.id] === "RED").length
    victory.declareVictory(game, victory.finalVictory({
      turn: 16, polishPeace: !!game.polishPeace, polandOutsideVC: game.politics.polandOutsideVCs.length > 0,
      ukrainianVCs, omsk: game.control["zone-197"], sevastopol: game.control["zone-304"]
    }), "Campaign ended after turn 16.")
    return
  }
  game.turn++
  game.phase = "preparation"
  game.state = "preparation"
  game.active = "WHITE"
}

function action(game, current, verb, argument) {
  if (game.result !== null || current !== game.active) throw new Error("Not the active player")
  const advertised = legalActions(game)[verb]
  if (advertised === undefined || advertised === 0 || Array.isArray(advertised) && !advertised.includes(argument)) throw new Error("Illegal action")
  if (verb === "undo") return core.popUndo(game)
  const seed = game.seed, phase = game.phase, round = game.actionRound
  const reversible = new Set(["ops", "sr", "special", "event", "activate_move", "activate_combat", "end_activation",
    "move", "end_unit", "end_move_space", "end_movement", "redeploy", "advance", "repair", "take_loss", "retreat", "eliminate_unit",
    "select_move_space", "select_move", "move_stack", "select_attacker", "choose_attack_target", "cancel_attack", "end_advance"])
  if (reversible.has(verb)) core.pushUndo(game)
  else core.clearUndo(game)
  const result = performAction(game, current, verb, argument)
  if (game.seed !== seed || game.active !== current || game.phase !== phase || game.actionRound !== round || game.result !== null)
    core.clearUndo(game)
  return result
}
function performAction(game, current, verb, argument) {
  if (game.result !== null || current !== game.active) throw new Error("Not the active player")
  const advertised = legalActions(game)[verb]
  if (advertised === undefined || advertised === 0 || Array.isArray(advertised) && !advertised.some(value => JSON.stringify(value) === JSON.stringify(argument)))
    throw new Error("Illegal action")
  // Existing saves can recover deployments still visible on their board.
  if (!game.deployedReinforcements)
    for (const piece of game.pieces) actionEvents.rememberDeployment(game, piece)
  if (game.phase === "preparation") {
    prepareTurn(game, game.turn)
    game.phase = politics.hasPoliticalPhase(game.turn) ? "politics" : "action"
    game.state = game.phase
    game.active = "WHITE"
    game.politicalBidIndex = 0
    if (game.phase === "action") game.actionRound = 1
    game.log.push(game.phase === "politics" ? "Political bidding opened." : "Action round 1 opened.")
  } else if (game.phase === "politics") {
    const box = politics.BOXES[Math.floor(game.politicalBidIndex / 2)]
    politics.commitBid(game, current, box, argument)
    if (game.hands[current].includes(argument)) game.hands[current] = game.hands[current].filter(id => id !== argument)
    else game.politics.specialAvailable[current] = game.politics.specialAvailable[current].filter(id => id !== argument)
    cards.resolvePoliticalBidCard(game, current, argument)
    const card = cards.getCard(argument)
    const rng = core.createRng(game.seed)
    game.politics.bidValues[current][box] = card.value ?? actionEvents.getActionEvent(argument).politicalValue(game, { rolls: [rng.rollDie()] })
    game.seed = rng.seed
    game.politicalBidIndex++
    game.log.push(`${current} committed an AC to the ${box} political box.`)
    if (game.politicalBidIndex === 6) {
      game.log.push("Political allocations revealed.")
      beginPoliticalResolution(game)
    } else game.active = otherSide(current)
  } else if (game.phase === "political_select") {
    const pending = game.politics.selectionQueue.shift()
    game.politicalDeck.splice(game.politicalDeck.indexOf(argument), 1)
    game.politics.selected.push({ id: argument, box: pending.box, side: current, method: "selected" })
    game.log.push(`${current} selected ${eventLog.cardName(cards.getCard(argument))} for ${pending.box}.`)
    if (game.politics.selectionQueue.length) {
      politics.refillSelectionPool(game, game.politics.selectionQueue[0].box)
      game.active = game.politics.selectionQueue[0].actor
    }
    else finishPoliticalResolution(game)
  } else if (game.phase === "political_choice") {
    const next = politicalChoices.apply(game, verb, argument)
    if (next) game.active = next.actor
    else if (!game.politics.effectsApplied) finishPoliticalResolution(game)
    else closePoliticalResolution(game)
  } else if (game.phase === "action") {
    if (verb === "event") {
      const cardId = argument
      const card = cards.getCard(cardId)
      const event = actionEvents.getActionEvent(cardId)
      const decisions = actionEvents.legalDecisions(game, cardId)
      if (!card || !event || !decisions.length || !game.hands[current].includes(cardId))
        throw new Error("Illegal event")
      if (decisions.length === 1 && !decisionRequiresChoice(cardId)) {
        resolveEvent(game, current, cardId, decisions[0])
        finishRound(game, current, "event")
        return game
      }
      game.pendingEvent = { cardId, decisions }
      return game
    }
    if (verb === "event_choice") {
      const cardId = game.pendingEvent.cardId
      resolveEvent(game, current, cardId, JSON.parse(argument))
      game.pendingEvent = null
      finishRound(game, current, "event")
    } else if (["ops", "sr", "rs"].includes(verb)) {
      const card = cards.getCard(argument)
      cards.playCard(game, current, card, verb)
      game.log.push(`${current} played ${eventLog.cardName(card)} for ${verb.toUpperCase()} and discarded it.`)
      if (verb === "rs") {
        game.replacementSteps ??= { RED: 0, WHITE: 0 }
        game.replacementSteps[current] += card.value
        game.log.push(`• ${current} gained ${card.value} replacement steps (${game.replacementSteps[current]} available).`)
        finishRound(game, current, verb)
      } else campaignActions.begin(game, current, verb, card.value)
    } else if (verb === "special") {
      game.log.push(`${current} used the special action for one activation.`)
      campaignActions.begin(game, current, "ops", 1)
    } else if (verb === "pass") {
      game.log.push(`${current} passed action round ${game.actionRound}.`)
      finishRound(game, current, verb)
    }
    else if (verb === "done") {
      const mode = game.actionContext.mode
      if (game.actionContext.remainingCV > 0)
        game.log.push(`• ${current} finished ${mode.toUpperCase()} with ${game.actionContext.remainingCV} unused CV.`)
      game.actionContext = null
      finishRound(game, current, mode)
    } else campaignActions.perform(game, current, verb, argument)
  } else if (game.phase === "logistics") {
    if (verb === "repair") {
      const piece = game.pieces.find(piece => piece.id === argument)
      piece.status = "full"
      game.replacementSteps[current]--
      game.repairUsed ??= { RED: 0, WHITE: 0 }
      game.repairUsed[current]++
      game.log.push(`${current} repaired ${piece.name} at ${eventLog.location(piece.zone_id)} (reduced → full).`)
      game.log.push(`• ${current} spent one replacement step (${game.replacementSteps[current]} remaining).`)
    } else if (current === "WHITE" && (game.replacementSteps?.RED || 0) > 0) {
      game.active = "RED"
      game.log.push("RED replacement expenditure follows WHITE.")
    } else resolveLogistics(game)
  }
  return game
}

function finishRound(game, side, mode) {
  game.lastRoundMode ??= { RED: null, WHITE: null }
  game.lastRoundNumber ??= { RED: 0, WHITE: 0 }
  game.lastRoundMode[side] = mode
  game.lastRoundNumber[side] = game.actionRound
  game.log.push(`${side} completed action round ${game.actionRound}.`)
  if (side === "WHITE") game.active = "RED"
  else if (game.actionRound >= data.turns[game.turn - 1].actionRounds) {
    game.phase = game.state = "logistics"
    game.active = "WHITE"
  } else { game.actionRound++; game.active = "WHITE" }
}
function decisionRequiresChoice(cardId) {
  return /action-(red-(04|29|49|51|52)|white-(15|40|53))$/.test(cardId)
}
const singleRollEvents = new Set([
  "R06", "R14", "R25", "R26", "R37", "R41", "R51", "R52",
  "W06", "W13", "W20", "W23", "W25", "W30", "W35", "W41", "W48", "W51", "W52"
])
function resolveEvent(game, side, cardId, decision) {
  const card = cards.getCard(cardId)
  const code = `${side[0]}${String(card.number).padStart(2, "0")}`
  const rng = core.createRng(game.seed)
  const rolled = { ...decision, rolls: [rng.rollDie()] }
  if (["action-red-43", "action-white-34"].includes(cardId)) {
    const names = cardId === "action-red-43" ? factions.FACTIONS.filter(f => f.category === "republic").map(f => f.id) :
      ["Estonia", "Latvia", "Lithuania"]
    rolled.rollsByFaction = Object.fromEntries(names.map(name => [name, rng.rollDie()]))
  }
  game.seed = rng.seed
  const rolls = Object.entries(rolled.rollsByFaction ?? {}).map(([name, die]) => `${name} rolled ${die}.`)
  if (singleRollEvents.has(code) || ["R01", "R02", "R03"].includes(code) && decision.branch === "political")
    rolls.push(`Rolled ${rolled.rolls[0]}.`)
  const branch = decision.branch ? ` (${decision.branch})` : ""
  eventLog.resolve(game, `${side} played ${eventLog.cardName(card)} as an event${branch}.`,
    () => actionEvents.getActionEvent(cardId).apply(game, rolled), rolls)
  cards.playCard(game, side, card, "event")
  if (card.remove_after_event) game.log.push(`• Removed ${eventLog.cardName(card)} from the game.`)
  else game.log.push(`• Discarded ${eventLog.cardName(card)}.`)
}
function beginPoliticalResolution(game) {
  game.politicalDeck ??= data.cardFaces.filter(card => card.category === "political").map(card => card.id).sort()
  game.politicalDiscard ??= []
  const rng = core.createRng(game.seed)
  game.politics.selected = []
  game.politics.selectionQueue = []
  game.politics.resolvedEffects = []
  for (const box of politics.BOXES) {
    const red = game.politics.bidValues?.RED?.[box] ?? cards.getCard(game.politics.bids.RED[box])?.value ?? 0
    const white = game.politics.bidValues?.WHITE?.[box] ?? cards.getCard(game.politics.bids.WHITE[box])?.value ?? 0
    const die = rng.rollDie()
    const mode = game.options.political_mode
    const plan = politics.politicalDrawPlan({ mode, redCV: red, whiteCV: white, die })
    const result = [`${plan.randomCount} random`, plan.selectCount && `${plan.selectCount} chosen by ${plan.selectingSide}`].filter(Boolean).join(", ")
    const inputs = mode === "rulebook_random_1_to_3" ? `rolled ${die}` : `RED ${red} CV, WHITE ${white} CV`
    game.log.push(`• ${box} political box (${inputs}): ${result}.`)
    for (let i = 0; i < plan.randomCount; i++)
      game.politics.selected.push({ side: null, box, id: politics.drawPoliticalCard(game, box, rng), method: "random" })
    for (let i = 0; i < plan.selectCount; i++)
      game.politics.selectionQueue.push({ box, actor: plan.selectingSide })
  }
  game.seed = rng.seed
  if (game.politics.selectionQueue.length) {
    politics.refillSelectionPool(game, game.politics.selectionQueue[0].box)
    game.phase = game.state = "political_select"
    game.active = game.politics.selectionQueue[0].actor
  } else finishPoliticalResolution(game)
}
function finishPoliticalResolution(game) {
  game.politics.resolvedEffects ??= []
  if (!game.politics.specialPrepared) {
    const previous = game.politics.selected
    politics.resolveSpecialCards(game)
    politics.revealPoliticalCards(game)
    for (const entry of previous)
      if (entry.method === "random")
        game.log.push(`• Revealed ${eventLog.cardName(cards.getCard(entry.id))}, drawn for the ${entry.box} box.`)
    const special = game.politics.specialResolution
    if (special && game.politics.selected !== previous) {
      const card = eventLog.cardName(cards.getCard(special.cardId))
      game.log.push(`Resolved ${card} as the special political card.`)
      for (const entry of previous) {
        if (entry.id === special.cardId || game.politics.selected.includes(entry)) continue
        const name = eventLog.cardName(cards.getCard(entry.id))
        const verb = special.kind === "reshuffle_draw_six" ? "Returned" : "Discarded"
        game.log.push(`• ${verb} ${name} from the ${entry.box} box.`)
      }
      if (special.kind === "reshuffle_draw_six") {
        game.log.push("• Reshuffled the political deck.")
        for (const entry of game.politics.selected)
          game.log.push(`• Drew ${eventLog.cardName(cards.getCard(entry.id))} for the ${entry.box} box.`)
      }
    }
    game.politics.specialPrepared = true
    const rng = core.createRng(game.seed)
    for (const selected of game.politics.selected) {
      const card = cards.getCard(selected.id)
      if (card.number === 63 && selected.method === "selected")
        game.politics.pendingPreEffects.push({ kind: "replace_one_each_red_white_box", actor: selected.side, sourceCardId: card.id })
      if (card.number === 64) {
        const die = rng.rollDie()
        const leader = game.vcMarkers.RED >= game.vcMarkers.WHITE ? "RED" : "WHITE"
        const actor = die === 6 ? otherSide(leader) : leader
        const kind = die <= 3 ? "replace_all_one_box" : die <= 5 ? "negate_faction_ip_and_shift_fcm" : "choose_spy_option"
        game.politics.pendingPreEffects.push({ kind, actor, sourceCardId: card.id, die })
        game.politics.randomResults ??= []
        game.politics.randomResults.push({ cardId: card.id, die })
        game.log.push(`${eventLog.cardName(card)} rolled ${die}. ${actor} chooses its effect.`)
      }
    }
    game.seed = rng.seed
  }
  const beforeEffects = politicalChoices.pending(game)
  if (beforeEffects) {
    game.phase = game.state = "political_choice"
    game.active = beforeEffects.actor
    return
  }
  for (const selected of game.politics.selected) {
    const card = cards.getCard(selected.id)
    eventLog.resolve(game, `Resolved ${eventLog.cardName(card)} in the ${selected.box} political box.`,
      () => cards.resolvePoliticalEvent(game, card.number, selected.method === "selected" ? selected.side : null))
    game.politics.resolvedEffects.push({ id: card.id, side: selected.side, box: selected.box })
  }
  game.politics.effectsApplied = true
  const pending = politicalChoices.pending(game)
  if (pending) {
    game.phase = game.state = "political_choice"
    game.active = pending.actor
  } else closePoliticalResolution(game)
}
function closePoliticalResolution(game) {
  game.politicalDiscard ??= []
  politics.resolveInfluence(game)
  delete game.politics.turnRestrictions?.republicIpIgnored
  game.politics.negatedFactions = []
  game.politicalDiscard.push(...game.politics.selected.map(card => card.id))
  for (const entry of game.politics.selected)
    game.log.push(`• Discarded ${eventLog.cardName(cards.getCard(entry.id))} from the ${entry.box} political box.`)
  game.replacementSteps ??= { RED: 0, WHITE: 0 }
  for (const side of roles) {
    const steps = game.politics.replacementSteps?.[side] || 0
    game.replacementSteps[side] += steps
    if (steps) game.log.push(`• Transferred ${steps} political replacement steps to ${side} (${game.replacementSteps[side]} available).`)
  }
  for (const side of roles) for (const box of politics.BOXES) {
    const id = game.politics.bids[side][box]
    if (!id) continue
    if (cards.getCard(id).number <= 53) {
      game.discard[side].push(id)
      game.politicalAside[side] = game.politicalAside[side].filter(value => value !== id)
      game.log.push(`• ${side} discarded its committed action card from the ${box} political box.`)
    } else game.log.push(`• ${side} set aside its special bid card from the ${box} political box.`)
  }
  game.phase = game.state = "action"
  game.actionRound = 1
  game.active = "WHITE"
  game.log.push("Action round 1 opened after political resolution.")
}

module.exports = { roles, scenarios, setup, view, action, prepareTurn, phaseSequence, activeOrder }
