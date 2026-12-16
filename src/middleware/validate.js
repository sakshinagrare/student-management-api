// Usage: validate({ body: schema, query: schema, params: schema })
// Parsed (and coerced) values are stored on req.valid
module.exports = (schemas) => (req, res, next) => {
  const result = {};
  const errors = [];

  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) continue;
    const parsed = schemas[key].safeParse(req[key]);
    if (parsed.success) {
      result[key] = parsed.data;
    } else {
      parsed.error.issues.forEach((i) =>
        errors.push({ location: key, field: i.path.join('.'), message: i.message })
      );
    }
  }

  if (errors.length) {
    return res.status(400).json({ status: 'error', message: 'Validation failed', errors });
  }

  req.valid = result;
  next();
};
