function validateTask({ partial = false } = {}) {
  return (req, res, next) => {
    const { title, description, completed } = req.body || {};
    const errors = [];

    if (!partial || title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        errors.push('title is required and must be a non-empty string');
      } else if (title.length > 100) {
        errors.push('title must be 100 characters or fewer');
      }
    }
    if (description !== undefined && typeof description !== 'string') {
      errors.push('description must be a string');
    }
    if (completed !== undefined && typeof completed !== 'boolean') {
      errors.push('completed must be a boolean');
    }

    if (errors.length) return res.status(400).json({ error: 'Validation failed', details: errors });
    next();
  };
}

module.exports = { validateTask };
