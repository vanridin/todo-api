const store = require('../models/todoStore');

function getAll(req, res) {
  let todos = store.getAll();
  const { status } = req.query;
  if (status === 'completed') {
    todos = todos.filter((t) => t.completed === true);
  } else if (status === 'pending') {
    todos = todos.filter((t) => t.completed === false);
  } else if (status !== undefined) {
    return res.status(400).json({
      error: 'Validation failed',
      details: [{ field: 'status', message: 'status must be "completed" or "pending"' }],
    });
  }
  res.json(todos);
}

function getOne(req, res) {
  const todo = store.getById(req.params.id);
  if (!todo) return res.status(404).json({ error: 'NotFound', message: `Todo ${req.params.id} not found` });
  res.json(todo);
}

function createOne(req, res) {
  const { title, description } = req.body;
  const todo = store.create({ title: title.trim(), description });
  res.status(201).json(todo);
}

function replaceOne(req, res) {
  const { title, description, completed } = req.body;
  const todo = store.replace(req.params.id, { title: title.trim(), description, completed });
  if (!todo) return res.status(404).json({ error: 'NotFound', message: `Todo ${req.params.id} not found` });
  res.json(todo);
}

function updateOne(req, res) {
  const fields = {};
  const { title, description, completed } = req.body;
  if (title !== undefined) fields.title = title.trim();
  if (description !== undefined) fields.description = description;
  if (completed !== undefined) fields.completed = completed;

  const todo = store.patch(req.params.id, fields);
  if (!todo) return res.status(404).json({ error: 'NotFound', message: `Todo ${req.params.id} not found` });
  res.json(todo);
}

function deleteOne(req, res) {
  const removed = store.remove(req.params.id);
  if (!removed) return res.status(404).json({ error: 'NotFound', message: `Todo ${req.params.id} not found` });
  res.status(204).send();
}

module.exports = { getAll, getOne, createOne, replaceOne, updateOne, deleteOne };
