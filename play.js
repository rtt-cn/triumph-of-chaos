"use strict"
/* globals counterArt, data, layout, view, send_action, tocInitAids, tocRenderAids */

const tocUI = { ready: false, zoneElements: new Map(), stacks: new Map(), focusedStack: null, selected: null }
const cardFaces = new Map(data.cardFaces.map(card => [card.id, card]))
const spacesById = new Map(data.spaces.map(space => [space.id, space]))
const spacesByNumber = new Map(data.spaces.map(space => [space.printed_number, space.id]))
const cardActions = { bid: "Commit political bid", select_pc: "Select political card", event: "Play event",
  ops: "Play for operations", sr: "Strategic redeployment", rs: "Replacement steps" }
const actionNames = { next: "Continue", pass: "End action", done: "Finish card", activate_move: "Activate movement",
  activate_combat: "Activate combat", move: "Move", attack: "Attack", retreat: "Retreat", advance: "Advance",
  redeploy: "Strategic redeploy", repair: "Repair", special: "Special action",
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
    for (const argument of Array.isArray(values) ? values : [undefined]) {
      const choice = { verb, argument }
      if (Object.hasOwn(cardActions, verb) && cardFaces.has(argument)) {
        tocAddChoice(result.cards, argument, choice)
      } else if (routeActions.has(verb)) {
        const [source, destination] = argument.split("|").map(tocDisplayZone)
        if (tocUI.zoneElements.has(destination) && (tocUI.zoneElements.has(source) || tocPieceIsVisible(source)))
          tocAddChoice(result.routes, source, { ...choice, destination })
        else result.other.push(choice)
      } else if (verb === "repair") {
        if (tocPieceIsVisible(argument)) tocAddChoice(result.pieces, argument, choice)
        else result.other.push(choice)
      } else if ((verb === "activate_move" || verb === "activate_combat" || verb === "political_choice") && tocUI.zoneElements.has(tocDisplayZone(argument))) {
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
  send_action(choice.verb, choice.argument)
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
    button.classList.toggle("selected", zone === tocUI.selected)
  }
  for (const stack of tocUI.stacks.values()) for (const { piece, button } of stack) {
    const legal = tocUI.choices.pieces.has(piece.id) || tocUI.choices.routes.has(piece.id)
    button.classList.toggle("highlight", legal || destinations.has(tocDisplayZone(piece.zone_id)))
    button.classList.toggle("selected", piece.id === tocUI.selected)
    button.setAttribute("aria-pressed", String(piece.id === tocUI.selected))
  }
  document.getElementById("reserve").hidden = !tocUI.stacks.has("reserve") &&
    !tocUI.choices.spaces.has("reserve") && !destinations.has("reserve")
}
function tocSelect(target) {
  tocCloseMenu()
  tocUI.selected = tocUI.selected === target ? null : target
  if (tocUI.choices) tocHighlight()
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
    if (!event.target.closest("#toc-menu")) tocCloseMenu()
    if (event.target.id === "map") { tocSelect(null); tocFocusStack(null) }
  })
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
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
  tocInitAids()
  tocUI.ready = true
}
function tocRenderActions() {
  const target = document.getElementById("actions")
  target.replaceChildren()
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
  const preview = document.getElementById("card-preview")
  for (const id of ids) {
    const card = cardFaces.get(id)
    if (!card?.image) continue
    const choices = tocUI.choices.cards.get(id) || []
    const button = document.createElement("button")
    button.type = "button"
    button.className = "card"
    button.classList.toggle("highlight", choices.length > 0)
    const name = card.title || `${card.side || card.category} #${card.number || id}`
    const description = name + (card.value ? ` (${card.value} CV)` : "")
    const image = document.createElement("img")
    image.src = card.image
    image.alt = description
    button.append(image)
    tocDescribe(button, description)
    button.addEventListener("mouseenter", () => { preview.src = card.image; preview.hidden = false })
    button.addEventListener("mouseleave", () => { preview.hidden = true })
    button.onclick = event => {
      event.stopPropagation()
      preview.hidden = true
      if (!choices.length) return tocCloseMenu()
      if (choices[0].verb === "bid" || choices[0].verb === "select_pc") return tocSend(choices[0])
      tocShowMenu(event, description, ["event", "ops", "sr", "rs"].map(verb =>
        choices.find(choice => choice.verb === verb) || { verb, disabled: true }))
    }
    target.append(button)
  }
}
function tocRenderHand() {
  document.getElementById("card-preview").hidden = true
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
    if (tocUI.stacks.get(zone).length > 1) return
  }
  const choices = tocUI.choices.pieces.get(piece.id) || []
  if (choices.length) return tocUseChoices(event, piece.name, choices)
  if (tocUI.choices.routes.has(piece.id)) return tocSelect(piece.id)
  if (tocUI.choices.routes.has(zone) || tocUI.choices.spaces.has(zone))
    return tocClickSpace(event, zone)
  tocSelect(piece.id)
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
function on_update() {
  if (!tocUI.ready) on_init()
  tocCloseMenu()
  tocUI.pieces = new Map((view.pieces || []).map(piece => [piece.id, piece]))
  tocUI.choices = tocChoices()
  if (!tocUI.choices.routes.has(tocUI.selected)) tocUI.selected = null
  tocRenderActions()
  tocRenderHand()
  tocRenderPieces()
  tocHighlight()
  tocRenderAids(view)
}
