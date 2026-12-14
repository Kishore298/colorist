export function sendSuccess(res, data = null, status = 200, meta = undefined) {
  const payload = { ok: true, data };
  if (meta !== undefined) payload.meta = meta;
  return res.status(status).json(payload);
}

export function sendError(res, message = 'Request failed', status = 400, details = undefined) {
  const payload = { ok: false, error: { message } };
  if (details !== undefined) payload.error.details = details;
  return res.status(status).json(payload);
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
