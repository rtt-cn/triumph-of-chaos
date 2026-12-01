"use strict"
const test = require("node:test")
const fs = require("node:fs")
const path = require("node:path")
const { assert, root } = require("./support/contract.cjs")

function ruleMatrix() {
  const target = path.join(root, "data/rule-matrix.json")
  assert.ok(fs.existsSync(target), "Implementation missing: data/rule-matrix.json")
  return JSON.parse(fs.readFileSync(target, "utf8"))
}

test("sources: each executable rule records section, PDF page, phase and test ID", () => {
  const matrix = ruleMatrix()
  assert.ok(matrix.rules.length > 0)
  assert.ok(matrix.rules.every(rule => rule.id && rule.phase && rule.source_pdf_page && rule.source_section && rule.test_case_id))
})

test("sources: every FAQ correction has an explicit resolved implementation and tests", () => {
  const matrix = ruleMatrix()
  assert.equal(matrix.authorities.errata, "FAQ")
  assert.ok(matrix.faqCorrections.length > 0)
  assert.ok(matrix.faqCorrections.every(item => item.pdf_page >= 1 && item.pdf_page <= 7 && item.rule_ids.length && item.test_ids.length && item.status === "resolved"))
})

test("sources: paper-map and card-face provenance are distinct from Vassal and OCR aids", () => {
  const matrix = ruleMatrix()
  assert.equal(matrix.authorities.map, "paper_map")
  assert.equal(matrix.authorities.cards, "card_face_except_faq")
  assert.ok(matrix.sources.some(source => source.kind === "vassal" && source.authoritative === false))
  assert.ok(matrix.sources.some(source => source.kind === "ocr" && source.authoritative === false))
})

test("sources: unresolved second-pass map observations are excluded from executable graph", () => {
  const matrix = ruleMatrix()
  assert.ok(Array.isArray(matrix.unresolvedMapObservations))
  assert.ok(matrix.unresolvedMapObservations.every(item => item.second_pass && item.runtime_edge === false))
})
