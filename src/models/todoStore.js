const { randomUUID } = require('crypto');
const { getDb } = require('../db');

function row2todo(row) {
  return { ...row, completed: row.completed === 1 };
}

function getAll() {
  return getDb().prepare('SELECT * FROM todos ORDER BY createdAt ASC').all().map(row2todo);
}

function getById(id) {
  const row = getDb().prepare('SELECT * FROM todos WHERE id = ?').get(id);
  return row ? row2todo(row) : null;
}

function create({ title, description = '' }) {
  const id = randomUUID();
  const now = new Date().toISOString();
  getDb()
    .prepare('INSERT INTO todos (id, title, description, completed, createdAt, updatedAt) VALUES (?, ?, ?, 0, ?, ?)')
    .run(id, title, description, now, now);
  return getById(id);
}

function replace(id, { title, description = '', completed = false }) {
  const now = new Date().toISOString();
  const result = getDb()
    .prepare('UPDATE todos SET title = ?, description = ?, completed = ?, updatedAt = ? WHERE id = ?')
    .run(title, description, completed ? 1 : 0, now, id);
  return result.changes === 0 ? null : getById(id);
}

function patch(id, fields) {
  const todo = getById(id);
  if (!todo) return null;
  const now = new Date().toISOString();
  const title = 'title' in fields ? fields.title : todo.title;
  const description = 'description' in fields ? fields.description : todo.description;
  const completed = 'completed' in fields ? fields.completed : todo.completed;
  getDb()
    .prepare('UPDATE todos SET title = ?, description = ?, completed = ?, updatedAt = ? WHERE id = ?')
    .run(title, description, completed ? 1 : 0, now, id);
  return getById(id);
}

function remove(id) {
  const result = getDb().prepare('DELETE FROM todos WHERE id = ?').run(id);
  return result.changes > 0;
}

function clear() {
  getDb().prepare('DELETE FROM todos').run();
}

module.exports = { getAll, getById, create, replace, patch, remove, clear };
