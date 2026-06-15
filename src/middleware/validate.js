function validateCreate(req, res, next) {
  const { title, description, completed } = req.body;
  const errors = [];

  if (title === undefined || title === null) {
    errors.push({ field: 'title', message: 'title is required' });
  } else if (typeof title !== 'string' || title.trim().length === 0) {
    errors.push({ field: 'title', message: 'title must be a non-empty string' });
  } else if (title.trim().length > 200) {
    errors.push({ field: 'title', message: 'title must be 200 characters or fewer' });
  }

  if (description !== undefined && typeof description !== 'string') {
    errors.push({ field: 'description', message: 'description must be a string' });
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    errors.push({ field: 'completed', message: 'completed must be a boolean' });
  }

  if (errors.length) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }
  next();
}

function validateReplace(req, res, next) {
  // PUT requires title; same rules as create
  validateCreate(req, res, next);
}

function validatePatch(req, res, next) {
  const { title, description, completed } = req.body;
  const errors = [];

  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: 'Validation failed', details: [{ message: 'Request body must not be empty' }] });
  }

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      errors.push({ field: 'title', message: 'title must be a non-empty string' });
    } else if (title.trim().length > 200) {
      errors.push({ field: 'title', message: 'title must be 200 characters or fewer' });
    }
  }

  if (description !== undefined && typeof description !== 'string') {
    errors.push({ field: 'description', message: 'description must be a string' });
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    errors.push({ field: 'completed', message: 'completed must be a boolean' });
  }

  if (errors.length) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }
  next();
}

module.exports = { validateCreate, validateReplace, validatePatch };
