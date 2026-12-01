"use strict"
/* globals aidLayout, cardFaces, layout, tocCounterFace, tocPositionOnMap, view */

let activeFactionAid = "fcm"
const expandedAidStacks = new WeakMap()
const artUrl = face => "assets/" + face.split("/").map(encodeURIComponent).join("/")
const counterFace = image => "counters/" + image
const trackPositions = {
  turns: [5206, 5360, 5515, 5700, 5853, 6007, 6158, 6310, 6463],
  laterTurns: [5206, 5360, 5515, 5668, 5821, 5974, 6160],
  pit: {
    "Socialist Revolutionaries": [442, 4350, 122, 4, 7, "SR"],
    Poland: [442, 4513, 122, 0, 5, "Poland"],
    Ukraine: [442, 4674, 122, 0, 5, "Ukr"],
    Japan: [5491, 4980, 121, 3, 5, "Jap"]
  }
}
const numberFaces = {
  "RED resources": ["Mkr-Red-Factx1.png", "Mkr-Red-Factx10.png"],
  "WHITE resources": ["Mkr-White-Factx1.png", "Mkr-White-Factx10.png"],
  "RED victory cities": ["Mkr-VC-Red-x1 copy.png", "Mkr-VC-Red-x10.png"],
  "WHITE victory cities": ["Mkr-White-VCx1.png", "Mkr-White-VCx10.png"],
  "RED victory points": ["Mkr-VP-Redx1.png", "Mkr-VP-Redx10.png"],
  "WHITE victory points": ["Mkr-VP-White-x1 copy.png", "Mkr-VP-White-x10 copy.png"]
}
const reserveLocations = { RED: [1350, 393], WHITE: [1460, 5018], CZECH_LEGION: [1546, 4560] }
const fcmPositions = ["RED_CONTROL", "RED_INFLUENCE", "NEUTRAL", "WHITE_INFLUENCE", "WHITE_CONTROL"]
const clamp = (value, low, high) => Math.max(low, Math.min(high, value))

function aidImage(src, label) {
  const image = document.createElement("img")
  image.src = src
  image.alt = label
  image.title = label
  image.draggable = false
  return image
}
function renderMapMarkers(state) {
  const layer = document.getElementById("track-markers")
  layer.replaceChildren()
  const marks = []
  function mark(face, label, x, y, size = 75) { marks.push({ face, label, x, y, size }) }
  function number(label, value) {
    if (!Number.isFinite(value)) return
    const faces = numberFaces[label]
    const tens = Math.floor(value / 10)
    mark(counterFace(faces[0]), `${label}: ${value}`, 235, 3827 + 126 * (value % 10))
    if (tens) mark(counterFace(faces[1]), `${label} ×10: ${tens * 10}`, 410, 3827 + 126 * (Math.min(tens, 3) - 1))
  }
  for (const side of ["RED", "WHITE"]) {
    number(`${side} resources`, state.resources?.[side])
    number(`${side} victory cities`, state.vcMarkers?.[side])
    const titleSide = side === "RED" ? "Red" : "White"
    const rs = state.replacementSteps?.[side] ?? 0
    const red = side === "RED"
    const step = clamp(rs, 1, 10) - 1
    mark(counterFace(`Mkr-${titleSide}-Reps.png`), `${side} replacement steps: ${rs}`,
      (red ? 2568 : 2627) + (rs > 0 ? (step % 5) * 121 : -110),
      (red ? 280 : 4820) + (step >= 5 ? 128 : 0))
    const reinforcement = state.reinforcementTrack?.[side] ?? 0
    mark(counterFace(red ? "Mkr-Contrl-Red.png" : "Mkr-Contrl-White copy.png"),
      `${side} arriving reinforcements: ${["Start", "Elite armies full", "All armies full"][clamp(reinforcement, 0, 2)]}`,
      (red ? 3285 : 3337) + 121 * clamp(reinforcement, 0, 2), red ? 387 : 4962)
  }
  number(state.vp < 0 ? "RED victory points" : "WHITE victory points", Math.abs(state.vp ?? 0))
  const later = state.turn > 9
  const turnX = later ? trackPositions.laterTurns[state.turn - 10] : trackPositions.turns[state.turn - 1]
  if (turnX) mark(counterFace("Mkr-Turn copy.png"), `Turn ${state.turn}`, turnX, later ? 904 : 650)
  if (state.actionRound > 0)
    mark(counterFace(state.active === "RED" ? "Mkr-Red-Round.png" : "Mkr-White-Round.png"),
      `Action round ${state.actionRound}`, 5741 + 124 * (state.actionRound - 1), 1243)
  for (const [name, [x, y, step, start, max, suffix]] of Object.entries(trackPositions.pit)) {
    const value = state.politics?.pit?.[name]?.value ?? 0
    mark(counterFace(`Mkr-White-PIT-${suffix}.png`), `${name} involvement: ${value}`, x + step * clamp(start + value, 0, max), y)
  }
  for (const [id, active] of Object.entries(state.noAct ?? {})) {
    const anchor = layout.spaces[id]
    if (active && anchor) mark(counterFace("Mkr-No Act-White.png"), "NO ACT", anchor.x - 48, anchor.y + 33, 53)
  }
  for (const stack of aidLayout.reserve) {
    if (!state.strategicReserve?.[stack.faction]?.length) continue
    for (const [index, piece] of stack.counters.slice().reverse().entries())
      mark(piece.face, `${piece.name} · opening Strategic Reserve`, stack.x + index * 14, stack.y - index * 12, piece.width)
  }
  const redeployed = {}
  for (const piece of state.pieces ?? []) {
    if (piece.zone_id !== "reserve") continue
    const face = tocCounterFace(piece)
    const camp = piece.side ?? piece.camp
    const [x, y] = reserveLocations[camp] ?? reserveLocations.WHITE
    const offset = redeployed[camp] ?? 0
    if (face) mark(counterFace(face), `${piece.name} · Strategic Reserve`, x + offset * 15, y - offset * 10, 90)
    redeployed[camp] = offset + 1
  }
  const positions = new Map()
  for (const marker of marks) {
    const key = `${marker.x},${marker.y}`
    const offset = positions.get(key) ?? 0
    positions.set(key, offset + 1)
    const image = aidImage(artUrl(marker.face), marker.label)
    tocPositionOnMap(image, { x: marker.x + offset * 27, y: marker.y - offset * 21 })
    image.style.width = `${100 * marker.size / layout.width}%`
    layer.append(image)
  }
}

function placeOnAid(board, spec, element, x, y, width) {
  element.classList.add("aid-piece")
  element.style.left = `${100 * x / spec.width}%`
  element.style.top = `${100 * y / spec.height}%`
  element.style.width = `${100 * width / spec.width}%`
  board.append(element)
}
function deployedFaces(state) {
  const keys = new Set(Object.keys(state.deployedReinforcements ?? {}))
  for (const piece of state.pieces ?? [])
    if (piece.sourceEvent) keys.add(`${piece.sourceEvent}:${piece.name}`)
  const used = new Map()
  for (const key of keys) {
    const [sourceEvent, name] = key.split(":")
    const face = tocCounterFace({ sourceEvent, name })
    if (face) used.set(counterFace(face), (used.get(counterFace(face)) ?? 0) + 1)
  }
  return used
}
function renderAidStack(board, spec, key, x, y, counters) {
  if (!counters.length) return
  if (counters.length === 1) {
    const [piece] = counters
    placeOnAid(board, spec, aidImage(piece.src, piece.name), x, y, piece.width)
    return
  }
  const group = document.createElement("button")
  group.type = "button"
  group.className = "aid-stack"
  group.setAttribute("aria-label", counters.map(piece => piece.name).join(", "))
  group.setAttribute("aria-expanded", String(expandedAidStacks.get(board) === key))
  const width = Math.max(...counters.map(piece => piece.width))
  const height = Math.max(...counters.map(piece => piece.height))
  group.style.aspectRatio = `${width} / ${height}`
  counters.slice().reverse().forEach((piece, offset) => {
    const image = aidImage(piece.src, piece.name)
    image.style.width = `${100 * piece.width / width}%`
    image.style.setProperty("--fan-x", `${(x > spec.width / 2 ? -1 : 1) * (offset % 4) * 107}%`)
    image.style.setProperty("--fan-y", `${(y > spec.height / 2 ? -1 : 1) * Math.floor(offset / 4) * 112}%`)
    image.style.setProperty("--stack-offset", `${offset * 2}px`)
    group.append(image)
  })
  const badge = document.createElement("span")
  badge.className = "aid-badge"
  badge.textContent = counters.length
  group.append(badge)
  group.onclick = () => {
    const expanded = expandedAidStacks.get(board) !== key
    expandedAidStacks.set(board, expanded ? key : null)
    for (const stack of board.querySelectorAll(".aid-stack[aria-expanded=true]")) stack.setAttribute("aria-expanded", "false")
    group.setAttribute("aria-expanded", String(expanded))
  }
  placeOnAid(board, spec, group, x, y, width)
}
function renderAidStacks(board, spec, state) {
  const used = deployedFaces(state)
  for (const [index, stack] of spec.stacks.entries()) {
    const counters = stack.counters.filter(piece => {
      const count = used.get(piece.face) ?? 0
      if (count) used.set(piece.face, count - 1)
      return !count
    }).map(piece => ({ ...piece, src: artUrl(piece.face) }))
    if (!counters.length) {
      // The printed aid includes a picture under each counter, even when the slot is empty.
      const vacancy = document.createElement("span")
      vacancy.className = "aid-vacant"
      vacancy.textContent = "Deployed"
      vacancy.title = stack.counters.map(piece => piece.name).join(", ")
      const width = Math.max(...stack.counters.map(piece => piece.width))
      const height = Math.max(...stack.counters.map(piece => piece.height))
      vacancy.style.aspectRatio = `${width} / ${height}`
      placeOnAid(board, spec, vacancy, stack.x, stack.y, width)
      continue
    }
    renderAidStack(board, spec, index, stack.x, stack.y, counters)
  }
}
function renderFactionMarkers(board, spec, state) {
  for (const [faction, marker] of Object.entries(spec.markers)) {
    const name = faction === "Transcaucasus" ? "Transcaucasia" : faction
    const factionState = state.politics?.fcm?.[name]
    if (!factionState) continue
    const { position, control } = factionState
    const positionIndex = typeof position === "number" ? position + 2 : fcmPositions.indexOf(position)
    const controlColumn = control === "RED" ? 0 : control === "WHITE" ? 4 : 2
    const column = factionState.permanentlyNeutral || factionState.locked && controlColumn !== 2 || positionIndex < 0 ?
      controlColumn : clamp(positionIndex, 0, 4)
    const x = (["Britain", "France", "USA", "Transcaucasia", "Central Powers", "Khiva", "Astrakhan", "Czech Legion", "Turkistan"].includes(name) ? 1301 : 592) + column * 102
    const influence = state.politics?.table?.influence
    const description = `${name}: ${fcmPositions[column].replaceAll("_", " ")}`
    const image = aidImage(artUrl(marker.face), description)
    placeOnAid(board, spec, image, x, marker.y, 75)
    for (const [side, offset] of [["RED", -1], ["WHITE", 1]]) {
      const points = influence?.[side]?.[name]
      if (!points) continue
      const tag = document.createElement("span")
      tag.className = "aid-badge"
      tag.textContent = `${side[0]} ${points} IP`
      tag.title = `${side} influence in ${name}: ${points}`
      placeOnAid(board, spec, tag, x + offset * 58, marker.y + 34, 98)
    }
  }
}
function renderPoliticalTable(board, spec, state) {
  const { bids, table } = state.politics ?? {}
  for (const [index, box] of ["RED", "WHITE", "OTHER"].entries()) {
    const bidX = [266, 749, 1221][index]
    for (const [side, offset] of [["RED", -74], ["WHITE", 74]]) {
      if (!Object.hasOwn(bids?.[side] ?? {}, box) || !["politics", "political_select", "political_choice"].includes(state.phase)) continue
      const face = cardFaces.get(bids[side][box])
      const src = face?.image ?? `assets/cards/action/AC-${side === "RED" ? "Red" : "White"}-Back.png`
      placeOnAid(board, spec, aidImage(src, `${side} bid for ${box}${face ? ` · card ${face.number}` : " · face down"}`), bidX + offset, 575, 146)
    }
    const y = [208, 541, 872][index]
    const selected = ["political_select", "political_choice"].includes(state.phase) ?
      (table?.selected ?? []).filter(card => card.box === box) : []
    const cards = selected.flatMap(({ id }) => {
      const face = cardFaces.get(id)
      return face ? [{ name: `${box} · PC ${face.number}`, src: face.image, width: 198, height: 277 }] : []
    })
    renderAidStack(board, spec, box, 1903, y, cards)
    const discarded = cardFaces.get(table?.discard?.[box])
    if (discarded) placeOnAid(board, spec, aidImage(discarded.image, `${box} discard · PC ${discarded.number}`), 2415, y, 198)
  }
}
function renderAidBoard(board, aid, state) {
  const spec = aidLayout[aid]
  board.style.aspectRatio = `${spec.width} / ${spec.height}`
  board.style.backgroundImage = `url("${artUrl("aids/" + spec.image)}")`
  board.replaceChildren()
  if (aid === "politics") renderPoliticalTable(board, spec, state)
  else {
    renderAidStacks(board, spec, state)
    if (aid === "fcm") renderFactionMarkers(board, spec, state)
  }
}
function tocInitAids() {
  const section = document.getElementById("aids")
  const board = document.getElementById("faction-board")
  const tabs = section.querySelectorAll("[data-aid]")
  document.getElementById("aids-button").onclick = () => section.scrollIntoView({ block: "start", inline: "nearest" })
  for (const tab of tabs) {
    tab.setAttribute("aria-pressed", String(tab.dataset.aid === activeFactionAid))
    tab.onclick = () => {
      if (activeFactionAid === tab.dataset.aid) return
      activeFactionAid = tab.dataset.aid
      expandedAidStacks.delete(board)
      for (const item of tabs) item.setAttribute("aria-pressed", String(item === tab))
      board.setAttribute("aria-label", tab.textContent)
      renderAidBoard(board, activeFactionAid, view)
    }
  }
}
function tocRenderAids(state) {
  renderMapMarkers(state)
  renderAidBoard(document.getElementById("political-board"), "politics", state)
  renderAidBoard(document.getElementById("faction-board"), activeFactionAid, state)
}
