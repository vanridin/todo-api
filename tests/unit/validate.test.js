const { validateCreate, validateReplace, validatePatch } = require('../../src/middleware/validate');

function mockReq(body) {
  return { body };
}

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

// ─── validateCreate – failure cases ──────────────────────────────────────────

describe('validateCreate – failure cases', () => {
  test('returns 400 when title is missing', () => {
    const req = mockReq({});
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  test('returns 400 when title is null', () => {
    const req = mockReq({ title: null });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 400 when title is empty string', () => {
    const req = mockReq({ title: '' });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 400 when title is whitespace only', () => {
    const req = mockReq({ title: '   ' });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 400 when title exceeds 200 characters', () => {
    const req = mockReq({ title: 'a'.repeat(201) });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 400 when title is a number', () => {
    const req = mockReq({ title: 42 });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 400 when description is not a string', () => {
    const req = mockReq({ title: 'Valid', description: 123 });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    const body = res.json.mock.calls[0][0];
    expect(body.details.some((d) => d.field === 'description')).toBe(true);
  });

  test('returns 400 when completed is not a boolean', () => {
    const req = mockReq({ title: 'Valid', completed: 'true' });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    const body = res.json.mock.calls[0][0];
    expect(body.details.some((d) => d.field === 'completed')).toBe(true);
  });

  test('error response includes "Validation failed" error key', () => {
    const req = mockReq({});
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    const body = res.json.mock.calls[0][0];
    expect(body.error).toBe('Validation failed');
    expect(Array.isArray(body.details)).toBe(true);
  });
});

// ─── validateCreate – success cases ──────────────────────────────────────────

describe('validateCreate – success cases', () => {
  test('calls next() when title is valid', () => {
    const req = mockReq({ title: 'Buy milk' });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  test('calls next() when title is exactly 200 characters', () => {
    const req = mockReq({ title: 'a'.repeat(200) });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  test('calls next() with optional description as string', () => {
    const req = mockReq({ title: 'T', description: 'Some note' });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  test('calls next() with optional completed as boolean', () => {
    const req = mockReq({ title: 'T', completed: true });
    const res = mockRes();
    const next = jest.fn();
    validateCreate(req, res, next);
    expect(next).toHaveBeenCalled();
  });
});

// ─── validatePatch – failure cases ───────────────────────────────────────────

describe('validatePatch – failure cases', () => {
  test('returns 400 when body is empty', () => {
    const req = mockReq({});
    const res = mockRes();
    const next = jest.fn();
    validatePatch(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  test('returns 400 when title is empty string', () => {
    const req = mockReq({ title: '' });
    const res = mockRes();
    const next = jest.fn();
    validatePatch(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 400 when title is whitespace only', () => {
    const req = mockReq({ title: '   ' });
    const res = mockRes();
    const next = jest.fn();
    validatePatch(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 400 when title exceeds 200 chars', () => {
    const req = mockReq({ title: 'x'.repeat(201) });
    const res = mockRes();
    const next = jest.fn();
    validatePatch(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 400 when completed is not boolean', () => {
    const req = mockReq({ completed: 1 });
    const res = mockRes();
    const next = jest.fn();
    validatePatch(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 400 when description is not a string', () => {
    const req = mockReq({ description: [] });
    const res = mockRes();
    const next = jest.fn();
    validatePatch(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});

// ─── validatePatch – success cases ───────────────────────────────────────────

describe('validatePatch – success cases', () => {
  test('calls next() when only completed is provided', () => {
    const req = mockReq({ completed: true });
    const res = mockRes();
    const next = jest.fn();
    validatePatch(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  test('calls next() when only title is provided', () => {
    const req = mockReq({ title: 'Updated' });
    const res = mockRes();
    const next = jest.fn();
    validatePatch(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  test('calls next() when all fields are valid', () => {
    const req = mockReq({ title: 'T', description: 'D', completed: false });
    const res = mockRes();
    const next = jest.fn();
    validatePatch(req, res, next);
    expect(next).toHaveBeenCalled();
  });
});

// ─── validateReplace – failure cases ─────────────────────────────────────────

describe('validateReplace – failure cases', () => {
  test('returns 400 when title is missing', () => {
    const req = mockReq({ completed: true });
    const res = mockRes();
    const next = jest.fn();
    validateReplace(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});

// ─── validateReplace – success cases ─────────────────────────────────────────

describe('validateReplace – success cases', () => {
  test('calls next() with valid title', () => {
    const req = mockReq({ title: 'New title', completed: false });
    const res = mockRes();
    const next = jest.fn();
    validateReplace(req, res, next);
    expect(next).toHaveBeenCalled();
  });
});
