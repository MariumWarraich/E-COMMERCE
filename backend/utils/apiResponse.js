// Centralized API response formatting helpers
function ok(res, data, message = 'Success', meta = undefined) {
  const payload = { success: true, message, data };
  if (meta) payload.meta = meta;
  return res.status(200).json(payload);
}

function created(res, data, message = 'Created') {
  return res.status(201).json({ success: true, message, data });
}

function fail(res, status, message, errors = undefined) {
  const payload = { success: false, message };
  if (errors) payload.errors = errors;
  return res.status(status).json(payload);
}

// Express error-handling middleware (must have 4 args)
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}

module.exports = { ok, created, fail, errorHandler };
