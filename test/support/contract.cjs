"use strict"

const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")

const root = path.resolve(__dirname, "../..")

function subject(relativePath, method) {
  const absolute = path.join(root, relativePath)
  assert.ok(fs.existsSync(absolute), `Implementation missing: ${relativePath}`)
  const module = require(absolute)
  if (method !== undefined) {
    assert.equal(typeof module[method], "function", `${relativePath} must export ${method}()`)
    return module[method]
  }
  return module
}

function fixture(name) {
  return JSON.parse(fs.readFileSync(path.join(root, "test/fixtures", name), "utf8"))
}

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8")
}

module.exports = { assert, root, subject, fixture, read }
