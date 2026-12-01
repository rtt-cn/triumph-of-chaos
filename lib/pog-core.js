"use strict"

// Port of the deterministic primitives in ../paths-of-glory/rules.js.
const MODULUS = 34359738337
const MULTIPLIER = 200105

function createRng(seed) {
  if (!Number.isSafeInteger(seed) || seed < 1) throw new RangeError("seed must be a positive safe integer")
  return {
    seed,
    random(range) {
      if (!Number.isInteger(range) || range < 1) throw new RangeError("range must be positive")
      this.seed = this.seed * MULTIPLIER % MODULUS
      return this.seed % range
    },
    rollDie(sides = 6) { return this.random(sides) + 1 },
    shuffle(list) {
      for (let i = list.length - 1; i > 0; --i) {
        const j = this.random(i + 1)
        ;[list[i], list[j]] = [list[j], list[i]]
      }
      return list
    }
  }
}

function addSorted(values, item) {
  let lo = 0, hi = values.length
  while (lo < hi) {
    const mid = lo + hi >>> 1
    if (values[mid] < item) lo = mid + 1
    else hi = mid
  }
  if (values[lo] !== item) values.splice(lo, 0, item)
}

function mapSetSorted(values, key, value) {
  let lo = 0, hi = values.length / 2
  while (lo < hi) {
    const mid = lo + hi >>> 1
    if (values[mid * 2] < key) lo = mid + 1
    else hi = mid
  }
  if (values[lo * 2] === key) values[lo * 2 + 1] = value
  else values.splice(lo * 2, 0, key, value)
}

function pushUndo(game) {
  const { undo, ...state } = game
  game.undo ??= []
  game.undo.push(structuredClone(state))
}

function popUndo(game) {
  if (!game.undo?.length) throw new Error("Nothing to undo")
  const snapshot = game.undo.pop()
  const remaining = game.undo
  for (const key of Object.keys(game)) if (key !== "undo") delete game[key]
  Object.assign(game, snapshot)
  game.undo = remaining
  return game
}

function clearUndo(game) { game.undo = [] }

module.exports = { createRng, addSorted, mapSetSorted, pushUndo, popUndo, clearUndo }
