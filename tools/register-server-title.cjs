"use strict"
const fs = require("node:fs")
const path = require("node:path")

function register(serverRoot, databasePath) {
  const root = path.resolve(__dirname, "..")
  const Database = require(path.join(serverRoot, "node_modules/better-sqlite3"))
  const sql = fs.readFileSync(path.join(root, "title.sql"), "utf8")
  const db = new Database(databasePath)
  try {
    db.exec(sql)
    const title = db.prepare("select title_id,title_name,bgg from titles where title_id=?").get("toc")
    if (!title) throw new Error("ToC title registration failed")
    return title
  } finally { db.close() }
}

if (require.main === module) {
  const serverRoot = path.resolve(process.argv[2] || path.resolve(__dirname, "../../server"))
  const databasePath = path.resolve(process.argv[3] || path.join(serverRoot, "db"))
  process.stdout.write(JSON.stringify(register(serverRoot, databasePath)) + "\n")
}
module.exports = { register }
