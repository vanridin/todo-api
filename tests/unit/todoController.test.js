jest.mock('../../src/models/todoStore');

const store = require('../../src/models/todoStore');
const ctrl = require('../../src/controllers/todoController');

function mockReq({ body = {}, params = {}, query = {} } = {}) {
  return { body, params, query };
}

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => jest.clearAllMocks());

// ─── getAll – failure cases ───────────────────────────────────────────────────

describe('getAll – failure cases', () => {
  test('returns 400 for invalid ?status= query param', () => {
    store.getAll.mockReturnValue([]);
    const req = mockReq({ query: { status: 'invalid' } });
    const res = mockRes();
    ctrl.getAll(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'Validation failed' }),
    );
  });
});

// ─── getAll – success cases ───────────────────────────────────────────────────

describe('getAll – success cases', () => {
  test('returns all todos when no status filter', () => {
    const todos = [{ id: '1', completed: false }, { id: '2', completed: true }];
    store.getAll.mockReturnValue(todos);
    const req = mockReq({ query: {} });
    const res = mockRes();
    ctrl.getAll(req, res);
    expect(res.json).toHaveBeenCalledWith(todos);
  });

  test('filters completed todos when status=completed', () => {
    const todos = [
      { id: '1', completed: true },
      { id: '2', completed: false },
    ];
    store.getAll.mockReturnValue(todos);
    const req = mockReq({ query: { status: 'completed' } });
    const res = mockRes();
    ctrl.getAll(req, res);
    expect(res.json).toHaveBeenCalledWith([{ id: '1', completed: true }]);
  });

  test('filters pending todos when status=pending', () => {
    const todos = [
      { id: '1', completed: true },
      { id: '2', completed: false },
    ];
    store.getAll.mockReturnValue(todos);
    const req = mockReq({ query: { status: 'pending' } });
    const res = mockRes();
    ctrl.getAll(req, res);
    expect(res.json).toHaveBeenCalledWith([{ id: '2', completed: false }]);
  });
});

// ─── getOne – failure cases ───────────────────────────────────────────────────

describe('getOne – failure cases', () => {
  test('returns 404 when todo not found', () => {
    store.getById.mockReturnValue(null);
    const req = mockReq({ params: { id: 'missing-id' } });
    const res = mockRes();
    ctrl.getOne(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'NotFound' }),
    );
  });
});

// ─── getOne – success cases ───────────────────────────────────────────────────

describe('getOne – success cases', () => {
  test('returns the todo when found', () => {
    const todo = { id: 'abc', title: 'Test' };
    store.getById.mockReturnValue(todo);
    const req = mockReq({ params: { id: 'abc' } });
    const res = mockRes();
    ctrl.getOne(req, res);
    expect(res.json).toHaveBeenCalledWith(todo);
    expect(res.status).not.toHaveBeenCalled();
  });
});

// ─── createOne – success cases ────────────────────────────────────────────────

describe('createOne – success cases', () => {
  test('calls store.create with trimmed title', () => {
    const created = { id: '1', title: 'Buy milk', description: '', completed: false };
    store.create.mockReturnValue(created);
    const req = mockReq({ body: { title: '  Buy milk  ', description: '' } });
    const res = mockRes();
    ctrl.createOne(req, res);
    expect(store.create).toHaveBeenCalledWith({ title: 'Buy milk', description: '' });
  });

  test('responds with 201 and the created todo', () => {
    const created = { id: '1', title: 'Learn Jest' };
    store.create.mockReturnValue(created);
    const req = mockReq({ body: { title: 'Learn Jest' } });
    const res = mockRes();
    ctrl.createOne(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(created);
  });
});

// ─── replaceOne – failure cases ───────────────────────────────────────────────

describe('replaceOne – failure cases', () => {
  test('returns 404 when todo not found', () => {
    store.replace.mockReturnValue(null);
    const req = mockReq({ params: { id: 'bad' }, body: { title: 'X', completed: false } });
    const res = mockRes();
    ctrl.replaceOne(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'NotFound' }),
    );
  });
});

// ─── replaceOne – success cases ───────────────────────────────────────────────

describe('replaceOne – success cases', () => {
  test('returns updated todo on success', () => {
    const updated = { id: '1', title: 'New', description: '', completed: true };
    store.replace.mockReturnValue(updated);
    const req = mockReq({ params: { id: '1' }, body: { title: 'New', completed: true } });
    const res = mockRes();
    ctrl.replaceOne(req, res);
    expect(res.json).toHaveBeenCalledWith(updated);
    expect(res.status).not.toHaveBeenCalled();
  });

  test('calls store.replace with trimmed title', () => {
    const updated = { id: '1', title: 'Trimmed' };
    store.replace.mockReturnValue(updated);
    const req = mockReq({ params: { id: '1' }, body: { title: '  Trimmed  ', completed: false } });
    const res = mockRes();
    ctrl.replaceOne(req, res);
    expect(store.replace).toHaveBeenCalledWith('1', expect.objectContaining({ title: 'Trimmed' }));
  });
});

// ─── updateOne – failure cases ────────────────────────────────────────────────

describe('updateOne – failure cases', () => {
  test('returns 404 when todo not found', () => {
    store.patch.mockReturnValue(null);
    const req = mockReq({ params: { id: 'bad' }, body: { completed: true } });
    const res = mockRes();
    ctrl.updateOne(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'NotFound' }),
    );
  });
});

// ─── updateOne – success cases ────────────────────────────────────────────────

describe('updateOne – success cases', () => {
  test('patches completed field', () => {
    const patched = { id: '1', title: 'T', completed: true };
    store.patch.mockReturnValue(patched);
    const req = mockReq({ params: { id: '1' }, body: { completed: true } });
    const res = mockRes();
    ctrl.updateOne(req, res);
    expect(store.patch).toHaveBeenCalledWith('1', { completed: true });
    expect(res.json).toHaveBeenCalledWith(patched);
  });

  test('patches title with trim', () => {
    const patched = { id: '1', title: 'New', completed: false };
    store.patch.mockReturnValue(patched);
    const req = mockReq({ params: { id: '1' }, body: { title: '  New  ' } });
    const res = mockRes();
    ctrl.updateOne(req, res);
    expect(store.patch).toHaveBeenCalledWith('1', { title: 'New' });
  });

  test('only sends provided fields to store.patch', () => {
    const patched = { id: '1', title: 'T', completed: true };
    store.patch.mockReturnValue(patched);
    const req = mockReq({ params: { id: '1' }, body: { completed: true } });
    const res = mockRes();
    ctrl.updateOne(req, res);
    const callArg = store.patch.mock.calls[0][1];
    expect(callArg).not.toHaveProperty('title');
    expect(callArg).not.toHaveProperty('description');
  });
});

// ─── deleteOne – failure cases ────────────────────────────────────────────────

describe('deleteOne – failure cases', () => {
  test('returns 404 when todo not found', () => {
    store.remove.mockReturnValue(false);
    const req = mockReq({ params: { id: 'bad' } });
    const res = mockRes();
    ctrl.deleteOne(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'NotFound' }),
    );
  });
});

// ─── deleteOne – success cases ────────────────────────────────────────────────

describe('deleteOne – success cases', () => {
  test('returns 204 with empty body on success', () => {
    store.remove.mockReturnValue(true);
    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();
    ctrl.deleteOne(req, res);
    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.send).toHaveBeenCalled();
  });
});
