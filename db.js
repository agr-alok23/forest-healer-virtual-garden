const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");

const dataDirectory = path.join(__dirname, "data");
fs.mkdirSync(dataDirectory, { recursive: true });

const db = new Database(path.join(dataDirectory, "plants.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS plants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    scientific_name TEXT NOT NULL,
    emoji TEXT NOT NULL,
    region TEXT NOT NULL,
    uses TEXT NOT NULL,
    tags TEXT NOT NULL,
    cultural_note TEXT NOT NULL,
    ecological_role TEXT NOT NULL,
    growing_tip TEXT NOT NULL,
    caution TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT ''
  )
`);

const plantColumns = db.pragma("table_info(plants)");
if (!plantColumns.some((column) => column.name === "source")) {
  db.exec("ALTER TABLE plants ADD COLUMN source TEXT NOT NULL DEFAULT ''");
}

module.exports = db;
