import { sendError } from '../utils/apiResponse.js';

export function validate(schema, target = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message
      }));
      return sendError(res, 'Validation error', 400, details);
    }
    req.validated = req.validated || {};
    req.validated[target] = result.data;
    return next();
  };
}
