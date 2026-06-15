const store = require('../../src/models/todoStore');

beforeEach(() => {
  store.clear(); // will fail until clear() is implemented
});

// ─── Failure cases ────────────────────────────────────────────────────────────

describe('getById – failure', () => {
  test('returns null for unknown id', () => {
    expect(store.getById('does-not-exist')).toBeNull();
  });
});

describe('replace – failure', () => {
  test('returns null when id does not exist', () => {
    const result = store.replace('bad-id', { title: 'X', description: '', completed: false });
    expect(result).toBeNull();
  });
});

describe('patch – failure', () => {
  test('returns null when id does not exist', () => {
    const result = store.patch('bad-id', { completed: true });
    expect(result).toBeNull();
  });
});

describe('remove – failure', () => {
  test('returns false when id does not exist', () => {
    expect(store.remove('bad-id')).toBe(false);
  });
});

// ─── Success cases ────────────────────────────────────────────────────────────

describe('getAll', () => {
  test('returns empty array when store is empty', () => {
    expect(store.getAll()).toEqual([]);
  });

  test('returns all created todos', () => {
    store.create({ title: 'A' });
    store.create({ title: 'B' });
    expect(store.getAll()).toHaveLength(2);
  });
});

describe('create', () => {
  test('returns a todo with auto-generated id', () => {
    const todo = store.create({ title: 'Buy milk' });
    expect(todo.id).toBeDefined();
    expect(typeof todo.id).toBe('string');
  });

  test('sets title from input', () => {
    const todo = store.create({ title: 'Buy milk' });
    expect(todo.title).toBe('Buy milk');
  });

  test('defaults description to empty string when not provided', () => {
    const todo = store.create({ title: 'No desc' });
    expect(todo.description).toBe('');
  });

  test('stores provided description', () => {
    const todo = store.create({ title: 'T', description: 'Some detail' });
    expect(todo.description).toBe('Some detail');
  });

  test('defaults completed to false', () => {
    const todo = store.create({ title: 'T' });
    expect(todo.completed).toBe(false);
  });

  test('sets createdAt and updatedAt as ISO strings', () => {
    const todo = store.create({ title: 'T' });
    expect(() => new Date(todo.createdAt)).not.toThrow();
    expect(() => new Date(todo.updatedAt)).not.toThrow();
  });

  test('each created todo gets a unique id', () => {
    const a = store.create({ title: 'A' });
    const b = store.create({ title: 'B' });
    expect(a.id).not.toBe(b.id);
  });
});

describe('getById', () => {
  test('returns the correct todo by id', () => {
    const created = store.create({ title: 'Find me' });
    const found = store.getById(created.id);
    expect(found).toEqual(created);
  });
});

describe('replace', () => {
  test('replaces title, description, and completed', () => {
    const todo = store.create({ title: 'Old', description: 'Old desc' });
    const updated = store.replace(todo.id, { title: 'New', description: 'New desc', completed: true });
    expect(updated.title).toBe('New');
    expect(updated.description).toBe('New desc');
    expect(updated.completed).toBe(true);
  });

  test('updates updatedAt', () => {
    jest.useFakeTimers();
    const todo = store.create({ title: 'T' });
    jest.advanceTimersByTime(1000);
    const updated = store.replace(todo.id, { title: 'T2', description: '', completed: false });
    expect(updated.updatedAt).not.toBe(todo.createdAt);
    jest.useRealTimers();
  });

  test('preserves id and createdAt', () => {
    const todo = store.create({ title: 'T' });
    const updated = store.replace(todo.id, { title: 'T2', description: '', completed: false });
    expect(updated.id).toBe(todo.id);
    expect(updated.createdAt).toBe(todo.createdAt);
  });
});

describe('patch', () => {
  test('patches only the completed field', () => {
    const todo = store.create({ title: 'Toggle' });
    const updated = store.patch(todo.id, { completed: true });
    expect(updated.completed).toBe(true);
    expect(updated.title).toBe('Toggle');
  });

  test('patches only the title field', () => {
    const todo = store.create({ title: 'Old title' });
    const updated = store.patch(todo.id, { title: 'New title' });
    expect(updated.title).toBe('New title');
    expect(updated.completed).toBe(false);
  });

  test('ignores unknown fields', () => {
    const todo = store.create({ title: 'T' });
    const updated = store.patch(todo.id, { unknown: 'value' });
    expect(updated).not.toHaveProperty('unknown');
  });

  test('updates updatedAt on patch', () => {
    jest.useFakeTimers();
    const todo = store.create({ title: 'T' });
    jest.advanceTimersByTime(1000);
    const updated = store.patch(todo.id, { completed: true });
    expect(updated.updatedAt).not.toBe(todo.createdAt);
    jest.useRealTimers();
  });
});

describe('remove', () => {
  test('returns true and removes the todo', () => {
    const todo = store.create({ title: 'Delete me' });
    expect(store.remove(todo.id)).toBe(true);
    expect(store.getById(todo.id)).toBeNull();
  });

  test('does not affect other todos', () => {
    const a = store.create({ title: 'A' });
    const b = store.create({ title: 'B' });
    store.remove(a.id);
    expect(store.getById(b.id)).not.toBeNull();
  });
});
