"use strict"
/* globals counterArt, data, layout, view, send_action, tocInitAids, tocRenderAids */

const tocUI = { ready: false, zoneElements: new Map(), stacks: new Map(), focusedStack: null, selected: null }
const cardFaces = new Map(data.cardFaces.map(card => [card.id, card]))
const spacesById = new Map(data.spaces.map(space => [space.id, space]))
const spacesByNumber = new Map(data.spaces.map(space => [space.printed_number, space.id]))
const cardActions = { bid: "Commit political bid", select_pc: "Select political card", event: "Play event",
  ops: "Play for operations", sr: "Strategic redeployment", rs: "Replacement steps" }
const actionNames = { next: "Continue", pass: "End action", done: "提交行动", undo: "回退", end_activation: "结束激活",
  end_movement: "结束移动", end_unit: "停止队伍", end_move_space: "完成本堆叠", select_move_space: "结算移动堆叠", activate_move: "Activate movement",
  select_move: "选择移动单位", move_stack: "移动队伍", select_attacker: "选择攻击单位",
  choose_attack_target: "选择攻击目标", confirm_attack: "攻击", cancel_attack: "重新选择", end_advance: "结束推进",
  activate_combat: "Activate combat", move: "Move", attack: "Attack", retreat: "Retreat", advance: "Advance",
  redeploy: "Strategic redeploy", repair: "Repair", special: "Special action",
  take_loss: "承受损失", done_losses: "确认损失", done_retreat: "确认撤退", eliminate_unit: "无路可退：移除单位",
  political_choice: "Political choice", skip_choice: "Skip unavailable choice" }
const routeActions = new Set(["move", "attack", "retreat", "advance", "redeploy"])
const tocDisplayZone = zone => layout.aliases[zone] ?? zone

function tocAddChoice(index, target, choice) {
  if (!index.has(target)) index.set(target, [])
  index.get(target).push(choice)
}
function tocChoices() {
  const result = { cards: new Map(), pieces: new Map(), spaces: new Map(), routes: new Map(), other: [] }
  for (const [verb, values] of Object.entries(view.actions || {})) {
    if (!values) continue
    if (verb === "move" && view.actionContext?.movingUnits || verb === "attack" && view.actionContext?.attackingUnits) continue
    for (const argument of Array.isArray(values) ? values : [undefined]) {
      const choice = { verb, argument }
      if (Object.hasOwn(cardActions, verb) && cardFaces.has(argument)) {
        tocAddChoice(result.cards, argument, choice)
      } else if (verb === "move_stack" || verb === "choose_attack_target") {
        tocAddChoice(result.routes, verb === "move_stack" ? "move-stack" : "attack-stack", { ...choice, destination: tocDisplayZone(argument) })
      } else if (routeActions.has(verb)) {
        const [source, destination] = argument.split("|").map(tocDisplayZone)
        if (tocUI.zoneElements.has(destination) && (tocUI.zoneElements.has(source) || tocPieceIsVisible(source)))
          tocAddChoice(result.routes, source, { ...choice, destination })
        else result.other.push(choice)
      } else if (["repair", "take_loss", "eliminate_unit", "select_move", "select_attacker"].includes(verb)) {
        if (tocPieceIsVisible(argument)) tocAddChoice(result.pieces, argument, choice)
        else result.other.push(choice)
      } else if (["activate_move", "activate_combat", "select_move_space", "political_choice"].includes(verb) && tocUI.zoneElements.has(tocDisplayZone(argument))) {
        tocAddChoice(result.spaces, tocDisplayZone(argument), choice)
      } else if (verb === "event_choice") {
        const event = JSON.parse(argument)
        const target = tocDisplayZone(spacesByNumber.get(String(event.targetSpace)) ?? event.targetSpace)
        if (tocPieceIsVisible(event.targetUnit)) tocAddChoice(result.pieces, event.targetUnit, choice)
        else if (tocUI.zoneElements.has(target)) tocAddChoice(result.spaces, target, choice)
        else result.other.push(choice)
      } else {
        result.other.push(choice)
      }
    }
  }
  return result
}
function tocPieceIsVisible(id) {
  return tocUI.zoneElements.has(tocDisplayZone(tocUI.pieces.get(id)?.zone_id))
}

function tocName(id) {
  return spacesById.get(id)?.name || spacesById.get(spacesByNumber.get(String(id)))?.name ||
    tocUI.pieces.get(id)?.name || (id === "reserve" ? "Strategic Reserve" : id)
}
function tocChoiceLabel({ verb, argument }, inMenu = false) {
  if (Object.hasOwn(cardActions, verb)) return cardActions[verb]
  if (verb === "event_choice") {
    const event = JSON.parse(argument)
    const parts = [event.branch, tocName(event.targetUnit), tocName(event.targetSpace), ...(event.assetIds || [])].filter(Boolean)
    return "Choose " + (parts.length ? parts.join(" · ") : argument)
  }
  const label = actionNames[verb] || verb
  if (!argument || inMenu && (verb === "activate_move" || verb === "activate_combat" || verb === "repair")) return label
  if (routeActions.has(verb)) return `${label} to ${tocName(argument.split("|")[1])}`
  return `${label}: ${argument.split("|").map(tocName).join(" · ")}`
}

function tocCloseMenu() {
  document.getElementById("toc-menu").hidden = true
  if (tocUI.menuAnchor) tocUI.menuAnchor.classList.remove("menu-selected")
  tocUI.menuAnchor = null
}
function tocSend(choice) {
  tocCloseMenu()
  const needsConfirmation = new Set(["bid", "select_pc", "political_choice", "skip_choice", "event", "event_choice", "rs", "pass", "done", "done_losses", "done_retreat", "eliminate_unit", "attack", "next"])
  if (needsConfirmation.has(choice.verb)) {
    tocUI.pendingChoice = choice
    tocRenderActions()
    if (typeof update_header === "function") update_header()
    return
  }
  tocUI.pendingChoice = null
  send_action(choice.verb, choice.argument)
}
function tocCancelPending() {
  if (!tocUI.pendingChoice) return
  tocUI.pendingChoice = null
  tocRenderActions()
  if (typeof update_header === "function") update_header()
}
function tocShowMenu(event, title, choices) {
  tocCloseMenu()
  const menu = document.getElementById("toc-menu")
  const heading = document.createElement("li")
  heading.className = "title"
  heading.textContent = title
  menu.replaceChildren(heading)
  for (const choice of choices) {
    const row = document.createElement("li")
    const button = document.createElement("button")
    button.type = "button"
    button.textContent = tocChoiceLabel(choice, true)
    button.disabled = choice.disabled === true
    row.classList.toggle("disabled", button.disabled)
    button.onclick = () => tocSend(choice)
    row.append(button)
    menu.append(row)
  }
  tocUI.menuAnchor = event.currentTarget
  tocUI.menuAnchor.classList.add("menu-selected")
  menu.hidden = false
  const rect = event.currentTarget.getBoundingClientRect()
  const x = event.detail ? event.clientX : rect.left + rect.width / 2
  const y = event.detail ? event.clientY : rect.bottom
  menu.style.left = `${Math.max(4, Math.min(x - menu.offsetWidth / 2, innerWidth - menu.offsetWidth - 4))}px`
  menu.style.top = `${Math.max(4, Math.min(y - 10, innerHeight - menu.offsetHeight - 4))}px`
  if (!event.detail) menu.querySelector("button:not(:disabled)")?.focus()
}
function tocUseChoices(event, title, choices) {
  if (choices.length === 1) tocSend(choices[0])
  else if (choices.length) tocShowMenu(event, title, choices)
}

function tocDestinations() {
  return tocUI.choices.routes.get(tocUI.selected) || []
}
function tocHighlight() {
  const destinations = new Set(tocDestinations().map(choice => choice.destination))
  for (const [zone, button] of tocUI.zoneElements) {
    const active = tocUI.choices.spaces.has(zone) || tocUI.choices.routes.has(zone)
    button.classList.toggle("highlight", destinations.size ? destinations.has(zone) : active)
    button.classList.toggle("destination", destinations.has(zone))
    button.classList.toggle("selected", zone === tocUI.selected || zone === view.actionContext?.attackTarget)
    button.classList.toggle("attack-target", zone === view.actionContext?.attackTarget)
    button.classList.toggle("move-activated", !!view.actionContext?.moveZones?.includes(zone))
    button.classList.toggle("combat-activated", !!view.actionContext?.combatZones?.includes(zone))
    button.classList.toggle("resolving", view.actionContext?.movingZone === zone || view.combat?.battle?.from === zone)
  }
  for (const stack of tocUI.stacks.values()) for (const { piece, button } of stack) {
    const legal = tocUI.choices.pieces.has(piece.id) || tocUI.choices.routes.has(piece.id)
    button.classList.toggle("highlight", legal || destinations.has(tocDisplayZone(piece.zone_id)))
    const selected = piece.id === tocUI.selected || view.actionContext?.movingUnits?.includes(piece.id) || view.actionContext?.attackingUnits?.includes(piece.id)
    button.classList.toggle("selected", !!selected)
    button.setAttribute("aria-pressed", String(!!selected))
  }
  document.getElementById("reserve").hidden = !tocUI.stacks.has("reserve") &&
    !tocUI.choices.spaces.has("reserve") && !destinations.has("reserve")
}
function tocSelect(target) {
  tocCloseMenu()
  const ctx = view.actionContext, resolvingBattle = view.combat?.pendingLoss || view.combat?.pendingRetreat
  tocUI.selected = !resolvingBattle && ctx?.movingUnits?.length ? "move-stack" :
    !resolvingBattle && ctx?.attackingUnits?.length ? "attack-stack" : tocUI.selected === target ? null : target
  if (tocUI.choices) tocHighlight()
  if (typeof update_header === "function") update_header()
}
function tocClickSpace(event, zone) {
  event.stopPropagation()
  if (!tocUI.choices) return
  const targets = tocDestinations().filter(choice => choice.destination === zone)
  if (targets.length) return tocUseChoices(event, tocName(zone), targets)
  if (tocUI.choices.routes.has(zone)) return tocSelect(zone)
  const choices = tocUI.choices.spaces.get(zone) || []
  if (choices.length > 1 && choices.every(choice => choice.verb.startsWith("activate_")))
    return tocShowMenu(event, tocName(zone), choices)
  if (choices.length) return tocUseChoices(event, tocName(zone), choices)
  tocSelect(null)
  tocFocusStack(null)
}
function tocStatus(text) {
  document.getElementById("status").textContent = text
}
function tocDescribe(element, text) {
  element.title = text
  element.addEventListener("mouseenter", () => tocStatus(text))
  element.addEventListener("mouseleave", () => tocStatus(""))
}
function tocPositionOnMap(element, anchor) {
  element.style.left = `${100 * anchor.x / layout.width}%`
  element.style.top = `${100 * anchor.y / layout.height}%`
}

function on_init(_scenario, _gameOptions, _staticView) {
  if (tocUI.ready) return
  const layer = document.getElementById("map-spaces")
  for (const space of data.spaces) {
    if (tocDisplayZone(space.id) !== space.id) continue
    const anchor = layout.spaces[space.id]
    if (!anchor) continue
    const button = document.createElement("button")
    button.className = "map-space"
    button.dataset.zoneId = space.id
    button.type = "button"
    tocPositionOnMap(button, anchor)
    const name = `${space.printed_number} ${space.name}`
    tocDescribe(button, name)
    button.setAttribute("aria-label", name)
    button.onclick = event => tocClickSpace(event, space.id)
    layer.append(button)
    tocUI.zoneElements.set(space.id, button)
  }
  const reserve = document.getElementById("reserve-target")
  reserve.onclick = event => tocClickSpace(event, "reserve")
  tocUI.zoneElements.set("reserve", reserve)
  const counters = document.getElementById("counters-button")
  counters.onclick = () => counters.setAttribute("aria-pressed",
    String(document.getElementById("map").classList.toggle("hide-pieces")))
  document.getElementById("map-button").onclick = () => document.querySelector("main").scrollTo(0, 0)
  document.getElementById("hand-button").onclick = () => {
    const offer = document.getElementById("political-offer")
    if (!offer.hidden) document.getElementById("political-panel").open = true
    const target = offer.hidden ? document.getElementById("hand") : offer
    target.scrollIntoView({ block: "start", inline: "nearest" })
  }
  const mouseFocus = document.getElementById("mouse-focus")
  mouseFocus.checked = localStorage.getItem("toc/mouse-focus") === "true"
  mouseFocus.onchange = () => localStorage.setItem("toc/mouse-focus", String(mouseFocus.checked))
  document.addEventListener("click", event => {
    if (!event.target.closest(".toc-log-card")) tocHidePreview()
    if (!event.target.closest("#toc-menu")) tocCloseMenu()
    if (event.target.id === "map") { tocSelect(null); tocFocusStack(null) }
  })
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      tocHidePreview()
      tocCancelPending()
      tocUI.menuAnchor?.focus()
      tocSelect(null)
      tocFocusStack(null)
    }
  })
  function keepButtonKey(event) {
    if ((event.key === " " || event.key === "Enter") && event.target.closest("main button, main summary, #toc-menu button, #actions button"))
      event.stopPropagation()
  }
  document.addEventListener("keydown", keepButtonKey, true)
  document.addEventListener("keyup", keepButtonKey, true)
  window.addEventListener("resize", tocPositionPreview)
  document.getElementById("card-preview").onclick = event => { event.stopPropagation(); tocHidePreview() }
  tocInitAids()
  tocUI.ready = true
}
function tocSoloTurnTarget(seats, current, active, mode) {
  if (mode !== "play" || !["RED", "WHITE"].includes(current) || !["RED", "WHITE"].includes(active)) return null
  const red = seats?.find(seat => seat.role === "RED")
  const white = seats?.find(seat => seat.role === "WHITE")
  return red?.user_name && red.user_name === white?.user_name ? active : null
}
function tocRenderSoloTurn() {
  const active = tocSoloTurnTarget(typeof roles === "undefined" ? null : roles,
    typeof player === "undefined" ? null : player, view.active,
    typeof params === "undefined" ? null : params.mode)
  let button = document.getElementById("toc-current-player")
  if (!button) {
    button = document.createElement("button")
    button.id = "toc-current-player"
    button.type = "button"
    button.className = "action-button"
    document.getElementById("toolbar").after(button)
  }
  button.hidden = !active || Boolean(typeof snap_view !== "undefined" && snap_view)
  if (button.hidden) return
  button.textContent = `当前操作方：${active}`
  button.disabled = player === active
  button.title = button.disabled ? "已在当前操作方视角" : `切换到 ${active} 并继续操作`
  button.onclick = () => {
    const url = new URL(window.location.href)
    url.searchParams.set("role", active)
    window.location.assign(url.href)
  }
}
function tocRenderActions() {
  const target = document.getElementById("actions")
  target.replaceChildren()
  tocRenderSoloTurn()
  for (const card of document.querySelectorAll(".card[data-card-id]"))
    card.classList.toggle("pending", card.dataset.cardId === tocUI.pendingChoice?.argument)
  if (tocUI.pendingChoice) {
    const choice = tocUI.pendingChoice
    for (const [label, callback] of [["确认提交", () => {
      tocUI.pendingChoice = null
      target.replaceChildren()
      send_action(choice.verb, choice.argument)
    }], ["取消", tocCancelPending]]) {
      const button = document.createElement("button")
      button.type = "button"; button.className = "action-button"; button.textContent = label; button.onclick = callback
      target.append(button)
    }
    return
  }
  for (const choice of tocUI.choices.other) {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "action-button"
    button.textContent = tocChoiceLabel(choice)
    button.onclick = () => tocSend(choice)
    target.append(button)
  }
}
function tocRenderCards(target, ids) {
  target.replaceChildren()
  for (const id of ids) {
    const card = cardFaces.get(id)
    if (!card?.image) continue
    const choices = tocUI.choices.cards.get(id) || []
    const button = document.createElement("button")
    button.type = "button"
    button.className = "card"
    button.dataset.cardId = id
    button.classList.toggle("highlight", choices.length > 0)
    const name = card.title || `${card.side || card.category} #${card.number || id}`
    const description = name + (card.value ? ` (${card.value} CV)` : "")
    const image = document.createElement("img")
    image.src = card.image
    image.alt = description
    button.append(image)
    tocDescribe(button, description)
    button.addEventListener("mouseenter", event => tocShowPreview(card, event))
    button.addEventListener("mousemove", event => tocShowPreview(card, event))
    button.addEventListener("mouseleave", () => tocHidePreview())
    button.addEventListener("focus", event => tocShowPreview(card, event))
    button.addEventListener("blur", () => tocHidePreview())
    button.onclick = event => {
      event.stopPropagation()
      tocHidePreview()
      if (!choices.length) return tocCloseMenu()
      if (choices[0].verb === "bid" || choices[0].verb === "select_pc") return tocSend(choices[0])
      tocShowMenu(event, description, ["event", "ops", "sr", "rs"].map(verb =>
        choices.find(choice => choice.verb === verb) || { verb, disabled: true }))
    }
    target.append(button)
  }
}
function tocRenderHand() {
  tocHidePreview()
  const bid = view.actions?.bid || []
  const offer = view.actions?.select_pc || []
  tocRenderCards(document.getElementById("hand"), new Set([...(view.hand || []), ...bid]))
  document.getElementById("political-offer").hidden = !offer.length
  tocRenderCards(document.getElementById("political-cards"), offer)
}
function tocCounterFace(piece) {
  const faces = piece.printedToken ? counterArt.opening[piece.printedToken] :
    counterArt.eventVariants[`${piece.sourceEvent}:${piece.name}`] || counterArt.reinforcements[piece.name]
  return faces?.[piece.status === "reduced" || piece.status === "wounded" ? 1 : 0] || faces?.[0]
}
function tocPlaceStack(zone) {
  const stack = tocUI.stacks.get(zone)
  const anchor = layout.spaces[zone]
  if (!stack || !anchor) return
  const focused = tocUI.focusedStack === zone && stack.length > 1
  const direction = anchor.x > 5200 ? -1 : 1
  const below = anchor.y > 4500 ? -1 : 1
  stack.forEach(({ button }, index) => {
    const offset = (index - (stack.length - 1) / 2) * 2
    const x = focused ? direction * (40 + 64 * (index % 8)) : offset
    const y = focused ? below * (10 + 35 * Math.floor(index / 8)) : -offset
    button.style.transform = `translate(${x}px, ${y}px)`
    button.style.zIndex = String((focused ? 1000 : 1) + index)
  })
}
function tocFocusStack(zone) {
  if (zone === tocUI.focusedStack) return
  const previous = tocUI.focusedStack
  tocUI.focusedStack = zone
  tocPlaceStack(previous)
  tocPlaceStack(zone)
}
function tocClickPiece(event, piece) {
  event.stopPropagation()
  const zone = tocDisplayZone(piece.zone_id)
  if (tocDestinations().some(choice => choice.destination === zone))
    return tocClickSpace(event, zone)
  if (zone !== "reserve" && tocUI.focusedStack !== zone) {
    tocCloseMenu()
    tocFocusStack(zone)
    if ((tocUI.stacks.get(zone)?.length || 0) > 1) return
  }
  const choices = tocUI.choices.pieces.get(piece.id) || []
  if (choices.length) return tocUseChoices(event, piece.name, choices)
  if (tocUI.choices.routes.has(piece.id)) return tocSelect(piece.id)
  if (tocUI.choices.routes.has(zone) || tocUI.choices.spaces.has(zone))
    return tocClickSpace(event, zone)
  // Inspecting an unavailable counter must not make it look selected for an action.
}
function tocRenderPieces() {
  const target = document.getElementById("pieces")
  const reserve = document.getElementById("reserve-pieces")
  target.replaceChildren()
  reserve.replaceChildren()
  tocUI.stacks.clear()
  for (const piece of tocUI.pieces.values()) {
    const zone = tocDisplayZone(piece.zone_id)
    const anchor = layout.spaces[zone]
    if (!anchor && zone !== "reserve") continue
    const button = document.createElement("button")
    button.type = "button"
    button.className = `piece ${(piece.camp || "neutral").toLowerCase()}`
    button.dataset.pieceId = piece.id
    button.setAttribute("aria-label", piece.name)
    const face = tocCounterFace(piece)
    if (face) {
      const image = document.createElement("img")
      image.src = "assets/counters/" + encodeURIComponent(face)
      image.alt = ""
      button.append(image)
    } else {
      button.textContent = piece.name
      button.classList.add("unmatched")
    }
    const description = [piece.name, tocName(piece.zone_id), piece.faction, piece.status].filter(Boolean).join(" · ")
    tocDescribe(button, description)
    button.onclick = event => tocClickPiece(event, piece)
    tocAddChoice(tocUI.stacks, zone, { piece, button })
    if (anchor) {
      tocPositionOnMap(button, anchor)
      button.addEventListener("mouseenter", () => {
        if (document.getElementById("mouse-focus").checked) tocFocusStack(zone)
      })
      target.append(button)
    } else {
      reserve.append(button)
    }
  }
  for (const zone of tocUI.stacks.keys()) tocPlaceStack(zone)
}
function tocRenderActivationMarkers() {
  let layer = document.getElementById("activation-markers")
  if (!layer) {
    layer = document.createElement("div"); layer.id = "activation-markers"
    document.getElementById("map").append(layer)
  }
  layer.replaceChildren()
  for (const [kind, zones] of [["move", view.actionContext?.moveZones], ["attack", view.actionContext?.combatZones]]) {
    for (const zone of zones || []) {
      const anchor = layout.spaces[tocDisplayZone(zone)]
      if (!anchor) continue
      const marker = document.createElement("button")
      marker.type = "button"; marker.className = `activation-marker ${kind}`; marker.dataset.zoneId = zone
      marker.textContent = kind === "move" ? "移动" : "攻击"
      marker.setAttribute("aria-label", `${tocName(zone)}：${marker.textContent}标记，展开单位`)
      marker.classList.toggle("resolving", view.actionContext?.movingZone === zone || view.combat?.battle?.from === zone)
      tocPositionOnMap(marker, anchor)
      const ctx = view.actionContext
      marker.disabled = ctx?.stage === "movement" && (kind === "attack" || !!ctx.movingZone && ctx.movingZone !== zone)
      marker.onclick = event => {
        event.stopPropagation(); tocCloseMenu(); tocFocusStack(tocDisplayZone(zone))
        if (kind === "move" && view.actions?.select_move_space?.includes(zone)) tocSend({ verb: "select_move_space", argument: zone })
      }
      layer.append(marker)
    }
  }
}
function on_update() {
  if (!tocUI.ready) on_init()
  tocCloseMenu()
  tocUI.pendingChoice = null
  tocUI.pieces = new Map((view.pieces || []).map(piece => [piece.id, piece]))
  tocUI.choices = tocChoices()
  if (!tocUI.choices.routes.has(tocUI.selected)) tocUI.selected = null
  if (view.actionContext?.movingUnit) tocUI.selected = view.actionContext.movingUnit
  if (!view.combat?.pendingLoss && !view.combat?.pendingRetreat) {
    if (view.actionContext?.movingUnits?.length) tocUI.selected = "move-stack"
    if (view.actionContext?.attackingUnits?.length) tocUI.selected = "attack-stack"
  }
  tocRenderActions()
  tocRenderHand()
  tocRenderPieces()
  if (view.actionContext?.movingZone) tocFocusStack(tocDisplayZone(tocUI.pieces.get(view.actionContext.movingUnits?.[0])?.zone_id || view.actionContext.movingZone))
  tocRenderActivationMarkers()
  tocHighlight()
  tocRenderAids(view)
}

// RTT calls on_log before on_update. Resolve references from the current public
// view, not the previous DOM or private hands. Old saved text logs still work.
function tocLogIndex() {
  if (tocUI.logPieces === view.pieces && tocUI.logIndex) return tocUI.logIndex
  const aliases = new Map()
  function add(text, kind, id, label = text) {
    if (text) aliases.set(text, { kind, id, text: label })
  }
  for (const name of [...Object.keys(counterArt.opening), ...Object.keys(counterArt.reinforcements)])
    add(name, "piece", name)
  for (const piece of view.pieces || []) add(piece.name, "piece", piece.name)
  for (const space of data.spaces) {
    add(space.name, "space", space.id)
    add(`${space.printed_number} ${space.name}`, "space", space.id)
    add(space.id, "space", space.id, `${space.printed_number} ${space.name}`)
  }
  add("Strategic Reserve", "space", "reserve")
  for (const card of cardFaces.values()) {
    const code = card.category === "political" ? `PC ${card.number}` :
      card.category === "action" ? `${card.side[0]}${String(card.number).padStart(2, "0")}` : null
    const label = code ? `${code}${card.title ? ` (${card.title})` : ""}` : card.title || card.id
    add(card.id, "card", card.id, label)
    if (code) {
      add(code, "card", card.id, label)
      add(label, "card", card.id)
      if (card.category === "political") add(`PC${card.number}`, "card", card.id, label)
    }
  }
  const pattern = [...aliases.keys()].sort((a, b) => b.length - a.length)
    .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")
  tocUI.logPieces = view.pieces
  return tocUI.logIndex = { aliases, pattern: new RegExp(`(?<![\\p{L}\\p{N}_])(${pattern})(?![\\p{L}\\p{N}_])`, "gu") }
}
function tocLogTokens(text) {
  const { aliases, pattern } = tocLogIndex()
  const tokens = []
  let offset = 0
  for (const match of String(text).matchAll(pattern)) {
    if (match.index > offset) tokens.push({ text: text.slice(offset, match.index) })
    tokens.push({ ...aliases.get(match[0]) })
    offset = match.index + match[0].length
  }
  if (offset < text.length) tokens.push({ text: text.slice(offset) })
  return tokens
}
function tocFocusLogReference(kind, id, locations = []) {
  tocCloseMenu()
  tocHidePreview()
  const candidates = kind === "piece" ? [...tocUI.pieces.values()].filter(p => p.name === id) : []
  const piece = candidates.find(p => locations.includes(p.zone_id)) || candidates[0]
  const zone = tocDisplayZone(kind === "space" ? id : piece?.zone_id || locations.at(-1))
  let target = kind === "piece" && piece ? tocUI.stacks.get(zone)?.find(p => p.piece.id === piece.id)?.button : null
  target ||= tocUI.zoneElements.get(zone)
  if (!target) { tocStatus(`${id} 当前不在地图上。`); return }
  // A log lookup is visual only: do not submit an action or change legal selection.
  if (innerWidth <= 400) document.querySelector("aside").hidden = true
  document.getElementById("map").classList.remove("hide-pieces")
  document.getElementById("counters-button").setAttribute("aria-pressed", "false")
  if (zone === "reserve") document.getElementById("reserve").hidden = false
  else tocFocusStack(zone)
  if (typeof update_zoom === "function") update_zoom()
  target.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" })
  target.focus({ preventScroll: true })
  target.classList.remove("log-focus")
  void target.offsetWidth
  target.classList.add("log-focus")
  target.addEventListener("animationend", () => target.classList.remove("log-focus"), { once: true })
}
function on_log(text) {
  const row = document.createElement("div")
  const tokens = tocLogTokens(String(text))
  const locations = tokens.filter(t => t.kind === "space").map(t => t.id)
  for (const token of tokens) {
    if (!token.kind) { row.append(document.createTextNode(token.text)); continue }
    const link = document.createElement("a")
    link.href = `#${token.kind}-${encodeURIComponent(token.id)}`
    link.className = `toc-log-link toc-log-${token.kind}`
    link.dataset.ref = token.id
    link.textContent = token.text
    link.title = token.kind === "card" ? "点击查看卡牌" : "点击定位并高亮"
    link.onclick = event => {
      event.preventDefault()
      if (token.kind === "card") tocShowPreview(cardFaces.get(token.id), event, true)
      else tocFocusLogReference(token.kind, token.id, locations)
    }
    row.append(link)
  }
  return row
}
function on_prompt(text) {
  if (tocUI.pendingChoice) {
    const choice = tocUI.pendingChoice, card = cardFaces.get(choice.argument)
    const label = card ? `${card.title || card.id} · ${tocChoiceLabel(choice)}` : tocChoiceLabel(choice)
    text = `尚未提交：${label}。点击“确认提交”执行，或“取消”返回。` +
      (["attack", "event", "event_choice", "bid", "select_pc"].includes(choice.verb) ? "提交后可能掷骰或揭示信息，不能回退。" : "")
  }
  if (tocUI.selected && !["move-stack", "attack-stack"].includes(tocUI.selected) && tocDestinations().length)
    text += ` 已选择 ${tocName(tocUI.selected)}；请点击高亮的目标地点。`
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
}
function tocPreviewPosition(x, y, width, height, viewportWidth, viewportHeight) {
  const gap = 16, margin = 8
  const left = x + gap + width <= viewportWidth - margin ? x + gap : x - gap - width
  const top = y + gap + height <= viewportHeight - margin ? y + gap : y - gap - height
  return { left: Math.max(margin, Math.min(left, viewportWidth - width - margin)),
    top: Math.max(margin, Math.min(top, viewportHeight - height - margin)) }
}
function tocPositionPreview() {
  const preview = document.getElementById("card-preview"), point = tocUI.previewPoint
  if (preview.hidden || !point) return
  const ratio = preview.naturalWidth && preview.naturalHeight ? preview.naturalWidth / preview.naturalHeight : 0.7
  const width = Math.min(420, innerWidth - 24, (innerHeight - 24) * ratio)
  preview.style.width = `${width}px`
  preview.style.height = `${width / ratio}px`
  const pos = tocPreviewPosition(point.x, point.y, width, width / ratio, innerWidth, innerHeight)
  preview.style.left = `${pos.left}px`
  preview.style.top = `${pos.top}px`
}
function tocShowPreview(card, event, pinned = false) {
  if (!card?.image) return
  const preview = document.getElementById("card-preview")
  const rect = event.currentTarget.getBoundingClientRect()
  const keyboard = event.type === "focus" || event.type === "click" && event.detail === 0
  tocUI.previewPoint = { x: keyboard ? rect.right : event.clientX, y: keyboard ? rect.top : event.clientY }
  preview.alt = card.title || card.id
  preview.classList.toggle("pinned", pinned)
  if (preview.getAttribute("src") !== card.image) preview.src = card.image
  preview.onload = tocPositionPreview
  preview.hidden = false
  tocPositionPreview()
}
function tocHidePreview() {
  const preview = document.getElementById("card-preview")
  preview.hidden = true
  preview.classList.remove("pinned")
  tocUI.previewPoint = null
}
