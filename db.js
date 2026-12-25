//load sqllite
const { DatabaseSync } = require("node:sqlite");
//new database file
const db = new DatabaseSync("uptime.db");

//each row represents one website
db.exec(`
  CREATE TABLE IF NOT EXISTS monitors (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    url TEXT NOT NULL
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS check_results (
    id INTEGER PRIMARY KEY,
    monitor_id INTEGER NOT NULL REFERENCES monitors(id),
    status TEXT NOT NULL,
    status_code INTEGER,
    checked_at TEXT NOT NULL
  );
`);

const columns = db.prepare("PRAGMA table_info(check_results)").all();

if (!columns.some(column => column.name === "response_time_ms")) {
  db.exec("ALTER TABLE check_results ADD COLUMN response_time_ms INTEGER");
}

// const check = db.prepare(
//   "INSERT INTO check_results (monitor_id, status, checked_at) VALUES (?, ?, ?)"
// );

// check.run(1, "Up", new Date().toISOString());

module.exports = db;