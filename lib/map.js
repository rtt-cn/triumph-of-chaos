"use strict"
const data = require("../data.js")

const routeProfiles = {
  rail: { type: "rail", movementCost: 1, srAllowed: true },
  road1: { type: "road1", movementCost: 1, srAllowed: false },
  road2: { type: "road2", movementCost: 2, srAllowed: false },
  special_arrow: { type: "special_arrow", movementCost: null, srAllowed: false }
}
const edgeKey = (a, b) => [a, b].sort().join("|")
const byEdge = new Map(data.edges.map(edge => [edgeKey(edge.from, edge.to), edge]))

function createMap() {
  return {
    spaces: data.spaces,
    edges: data.edges,
    edgeBetween(a, b) { return byEdge.get(edgeKey(a, b)) || null }
  }
}
function routeProfile(type) {
  if (!routeProfiles[type]) throw new Error(`Unknown route type: ${type}`)
  return routeProfiles[type]
}
function isLegalStep({ from, to, faction, passSpecial = false, turnRestrictions, closedRegions = [], regionByZone = {} }) {
  if (faction === "Ukraine" && turnRestrictions?.ukrainianForceActivationBlocked) return false
  if (closedRegions.includes(regionByZone[from]) || closedRegions.includes(regionByZone[to])) return false
  const edge = byEdge.get(edgeKey(from, to))
  if (!edge || edge.review_status !== "confirmed_visual") return false
  if (edge.type === "special_arrow") return !!passSpecial
  if (faction === "Finland" && edge.type === "road2") return false
  return true
}
function legalMoves(context) {
  const result = []
  for (const edge of data.edges) {
    const to = edge.from === context.from ? edge.to : edge.to === context.from ? edge.from : null
    if (!to || !isLegalStep({ ...context, to })) continue
    result.push({ to, edge, terrainCost: routeProfile(edge.type).movementCost, controlAllowed: true })
  }
  return result
}
function pointInPolygon(x, y, polygon) {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j]
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
function zoneAt(x, y) {
  for (const space of data.spaces)
    if (space.polygon && pointInPolygon(x, y, space.polygon)) return space.id
  return null
}

module.exports = { createMap, routeProfile, isLegalStep, legalMoves, zoneAt }
