process.env.DB_PATH = ':memory:';

const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const supertest = require('supertest');

// Re-require app fresh per describe block — clears module cache so the
// db singleton resets, giving each suite its own clean :memory: database.
function freshApp() {
  Object.keys(require.cache).forEach((key) => {
    if (key.includes('todo-api') || key.includes('src')) delete require.cache[key];
  });
  return require('../src/app');
}

describe('Health check', () => {
  const req = supertest(freshApp());

  test('GET /health returns ok', async () => {
    const res = await req.get('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });
});

describe('GET /api/todos', () => {
  let req;
  beforeEach(() => { req = supertest(freshApp()); });

  test('returns empty array initially', async () => {
    const res = await req.get('/api/todos');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  });

  test('returns created todos', async () => {
    await req.post('/api/todos').send({ title: 'Buy milk' });
    const res = await req.get('/api/todos');
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].title, 'Buy milk');
  });

  test('filters by status=completed', async () => {
    await req.post('/api/todos').send({ title: 'Done task' });
    const list = await req.get('/api/todos');
    const id = list.body[0].id;
    await req.patch(`/api/todos/${id}`).send({ completed: true });

    await req.post('/api/todos').send({ title: 'Pending task' });

    const res = await req.get('/api/todos?status=completed');
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].title, 'Done task');
  });

  test('filters by status=pending', async () => {
    await req.post('/api/todos').send({ title: 'Done task' });
    const list = await req.get('/api/todos');
    const id = list.body[0].id;
    await req.patch(`/api/todos/${id}`).send({ completed: true });
    await req.post('/api/todos').send({ title: 'Pending task' });

    const res = await req.get('/api/todos?status=pending');
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].title, 'Pending task');
  });

  test('returns 400 for invalid status query param', async () => {
    const res = await req.get('/api/todos?status=invalid');
    assert.equal(res.status, 400);
  });
});

describe('POST /api/todos', () => {
  let req;
  beforeEach(() => { req = supertest(freshApp()); });

  test('creates a todo with title only', async () => {
    const res = await req.post('/api/todos').send({ title: 'Learn Node' });
    assert.equal(res.status, 201);
    assert.equal(res.body.title, 'Learn Node');
    assert.equal(res.body.completed, false);
    assert.ok(res.body.id);
    assert.ok(res.body.createdAt);
    assert.ok(res.body.updatedAt);
  });

  test('creates a todo with title and description', async () => {
    const res = await req.post('/api/todos').send({ title: 'Learn Node', description: 'Use Express' });
    assert.equal(res.status, 201);
    assert.equal(res.body.description, 'Use Express');
  });

  test('returns 400 when title is missing', async () => {
    const res = await req.post('/api/todos').send({ description: 'No title' });
    assert.equal(res.status, 400);
    assert.equal(res.body.error, 'Validation failed');
    assert.ok(res.body.details.some((d) => d.field === 'title'));
  });

  test('returns 400 when title is empty string', async () => {
    const res = await req.post('/api/todos').send({ title: '   ' });
    assert.equal(res.status, 400);
  });

  test('returns 400 when title exceeds 200 chars', async () => {
    const res = await req.post('/api/todos').send({ title: 'a'.repeat(201) });
    assert.equal(res.status, 400);
  });

  test('returns 400 when completed is not boolean', async () => {
    const res = await req.post('/api/todos').send({ title: 'Test', completed: 'yes' });
    assert.equal(res.status, 400);
  });

  test('returns 400 when description is not a string', async () => {
    const res = await req.post('/api/todos').send({ title: 'Test', description: 123 });
    assert.equal(res.status, 400);
  });
});

describe('GET /api/todos/:id', () => {
  let req;
  beforeEach(() => { req = supertest(freshApp()); });

  test('returns a todo by id', async () => {
    const created = await req.post('/api/todos').send({ title: 'Find me' });
    const res = await req.get(`/api/todos/${created.body.id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.title, 'Find me');
  });

  test('returns 404 for unknown id', async () => {
    const res = await req.get('/api/todos/nonexistent-id');
    assert.equal(res.status, 404);
    assert.equal(res.body.error, 'NotFound');
  });
});

describe('PUT /api/todos/:id', () => {
  let req;
  beforeEach(() => { req = supertest(freshApp()); });

  test('replaces a todo fully', async () => {
    const created = await req.post('/api/todos').send({ title: 'Old title', description: 'Old desc' });
    const id = created.body.id;
    const res = await req.put(`/api/todos/${id}`).send({ title: 'New title', completed: true });
    assert.equal(res.status, 200);
    assert.equal(res.body.title, 'New title');
    assert.equal(res.body.description, '');
    assert.equal(res.body.completed, true);
  });

  test('returns 404 for unknown id', async () => {
    const res = await req.put('/api/todos/bad-id').send({ title: 'X' });
    assert.equal(res.status, 404);
  });

  test('returns 400 when title missing in PUT', async () => {
    const created = await req.post('/api/todos').send({ title: 'Temp' });
    const res = await req.put(`/api/todos/${created.body.id}`).send({ completed: true });
    assert.equal(res.status, 400);
  });
});

describe('PATCH /api/todos/:id', () => {
  let req;
  beforeEach(() => { req = supertest(freshApp()); });

  test('patches completed field', async () => {
    const created = await req.post('/api/todos').send({ title: 'Toggle me' });
    const id = created.body.id;
    const res = await req.patch(`/api/todos/${id}`).send({ completed: true });
    assert.equal(res.status, 200);
    assert.equal(res.body.completed, true);
    assert.equal(res.body.title, 'Toggle me');
  });

  test('patches title only', async () => {
    const created = await req.post('/api/todos').send({ title: 'Old' });
    const id = created.body.id;
    const res = await req.patch(`/api/todos/${id}`).send({ title: 'New' });
    assert.equal(res.status, 200);
    assert.equal(res.body.title, 'New');
  });

  test('returns 400 for empty body', async () => {
    const created = await req.post('/api/todos').send({ title: 'X' });
    const res = await req.patch(`/api/todos/${created.body.id}`).send({});
    assert.equal(res.status, 400);
  });

  test('returns 400 for invalid completed type', async () => {
    const created = await req.post('/api/todos').send({ title: 'X' });
    const res = await req.patch(`/api/todos/${created.body.id}`).send({ completed: 'true' });
    assert.equal(res.status, 400);
  });

  test('returns 404 for unknown id', async () => {
    const res = await req.patch('/api/todos/bad-id').send({ completed: true });
    assert.equal(res.status, 404);
  });
});

describe('DELETE /api/todos/:id', () => {
  let req;
  beforeEach(() => { req = supertest(freshApp()); });

  test('deletes a todo and returns 204', async () => {
    const created = await req.post('/api/todos').send({ title: 'Delete me' });
    const id = created.body.id;
    const del = await req.delete(`/api/todos/${id}`);
    assert.equal(del.status, 204);

    const get = await req.get(`/api/todos/${id}`);
    assert.equal(get.status, 404);
  });

  test('returns 404 when deleting unknown id', async () => {
    const res = await req.delete('/api/todos/bad-id');
    assert.equal(res.status, 404);
  });
});

describe('Unknown routes', () => {
  const req = supertest(freshApp());

  test('returns 404 for unknown route', async () => {
    const res = await req.get('/api/unknown');
    assert.equal(res.status, 404);
  });
});
