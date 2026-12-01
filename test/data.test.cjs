"use strict"
const test = require("node:test")
const { assert, subject } = require("./support/contract.cjs")

test("data: generated module contains every stable map space", () => {
  const data = subject("data.js")
  assert.equal(data.spaces.length, 308)
  assert.equal(data.spaces.find(s => s.id === "zone-001").name, "Petrograd")
})

test("data: all runtime edges are traceable confirmed visual routes", () => {
  const data = subject("data.js")
  assert.ok(data.edges.length >= 356)
  assert.ok(data.edges.every(e => e.review_status === "confirmed_visual" && e.source_crop))
})

test("data: all 221 card faces retain separate IDs, including the unresolved extra leader face", () => {
  const data = subject("data.js")
  assert.equal(data.cardFaces.length, 221)
  assert.equal(new Set(data.cardFaces.map(c => c.id)).size, 221)
  assert.equal(data.cardFaces.filter(c => c.category === "action").length, 110)
  assert.equal(data.cardFaces.filter(c => c.category === "political").length, 66)
  assert.equal(data.cardFaces.filter(c => c.category === "leader").length, 45)
  assert.equal(data.cards.filter(c => c.category === "leader").length, 44)
})

test("data: runtime cards contain verified face text and source reference", () => {
  const data = subject("data.js")
  assert.equal(data.cardFaces.length, 221)
  assert.ok(data.cardFaces.every(face => face.face_acceptance === "approved_by_user"))
  for (const card of data.cards) {
    if (card.category !== "action") assert.ok(card.title, card.id)
    assert.ok(card.image, card.id)
    assert.ok(card.source_ref, card.id)
    assert.equal(card.review_status, "verified", card.id)
    assert.equal(card.face_acceptance, "approved_by_user", card.id)
  }
})

test("data: tables and complete-campaign setup are materialized", () => {
  const data = subject("data.js")
  assert.ok(data.tables.combat)
  assert.ok(data.tables.political_card_generation)
  assert.ok(data.tables.cp_withdrawal)
  assert.ok(data.setup.campaign)
  assert.equal(data.setup.campaign.turns, 16)
})
