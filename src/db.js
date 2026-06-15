const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

let instance = null;

function getDb() {
  if (instance) return instance;

  const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'todos.db');

  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }

  instance = new Database(dbPath);

  instance.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      completed   INTEGER NOT NULL DEFAULT 0,
      createdAt   TEXT NOT NULL,
      updatedAt   TEXT NOT NULL
    )
  `);

  return instance;
}

function resetInstance() {
  if (instance) { instance.close(); instance = null; }
}

module.exports = { getDb, resetInstance };
