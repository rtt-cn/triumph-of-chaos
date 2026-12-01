"use strict"
const test = require("node:test")
const { assert, subject, fixture } = require("./support/contract.cjs")

function pogNext(seed, range) {
  const next = seed * 200105 % 34359738337
  return [next, next % range]
}

test("PoG core: MLCG advances exactly like PoG for several seeds", () => {
  const createRng = subject("lib/pog-core.js", "createRng")
  for (const seed of [1, 14327, 987654]) {
    const rng = createRng(seed)
    let expectedSeed = seed
    for (const range of [6, 13, 52, 6, 2]) {
      const [next, value] = pogNext(expectedSeed, range)
      assert.equal(rng.random(range), value)
      assert.equal(rng.seed, next)
      expectedSeed = next
    }
  }
})

test("PoG core: shuffle uses the same seeded Fisher-Yates decisions", () => {
  const createRng = subject("lib/pog-core.js", "createRng")
  const seed = 24680
  const expected = [1, 2, 3, 4, 5, 6, 7]
  let state = seed
  for (let i = expected.length - 1; i > 0; --i) {
    const [next, index] = pogNext(state, i + 1)
    state = next
    ;[expected[i], expected[index]] = [expected[index], expected[i]]
  }
  const rng = createRng(seed)
  const actual = [1, 2, 3, 4, 5, 6, 7]
  rng.shuffle(actual)
  assert.deepEqual(actual, expected)
  assert.equal(rng.seed, state)
})

test("PoG core: sorted set ignores duplicates and preserves order", () => {
  const addSorted = subject("lib/pog-core.js", "addSorted")
  const values = [2, 8]
  for (const item of [5, 2, 1, 10, 8]) addSorted(values, item)
  assert.deepEqual(values, [1, 2, 5, 8, 10])
})

test("PoG core: sorted key/value map replaces without duplicate key", () => {
  const mapSetSorted = subject("lib/pog-core.js", "mapSetSorted")
  const values = []
  mapSetSorted(values, 7, "a")
  mapSetSorted(values, 2, "b")
  mapSetSorted(values, 7, "c")
  assert.deepEqual(values, [2, "b", 7, "c"])
})

test("PoG core: undo restores nested game state and trims log", () => {
  const pushUndo = subject("lib/pog-core.js", "pushUndo")
  const popUndo = subject("lib/pog-core.js", "popUndo")
  const game = fixture("base-state.json")
  pushUndo(game)
  game.control["zone-001"] = "WHITE"
  game.hands.RED.pop()
  game.log.push("temporary action")
  popUndo(game)
  assert.equal(game.control["zone-001"], "RED")
  assert.equal(game.hands.RED.length, 2)
  assert.deepEqual(game.log, [])
})

test("PoG core: revealing hidden information clears undo history", () => {
  const pushUndo = subject("lib/pog-core.js", "pushUndo")
  const clearUndo = subject("lib/pog-core.js", "clearUndo")
  const game = fixture("base-state.json")
  pushUndo(game)
  assert.ok(game.undo.length > 0)
  clearUndo(game)
  assert.deepEqual(game.undo, [])
})
