import { AppError } from '../utils/AppError.js';

/**
 * Middleware validasi payload berbasis Zod (body, query, params).
 * Menghasilkan format error seragam yang kompatibel dengan AppError & frontend api.js.
 */
export function validate({ body, query, params } = {}) {
  return (req, res, next) => {
    try {
      req.validated = req.validated || {};

      if (params) {
        const parsed = params.safeParse(req.params);
        if (!parsed.success) {
          throw new AppError(
            'Parameter URL tidak valid',
            400,
            parsed.error.flatten().fieldErrors
          );
        }
        req.validated.params = parsed.data;
      }

      if (query) {
        const parsed = query.safeParse(req.query);
        if (!parsed.success) {
          throw new AppError(
            'Parameter query tidak valid',
            400,
            parsed.error.flatten().fieldErrors
          );
        }
        req.validated.query = parsed.data;
      }

      if (body) {
        const parsed = body.safeParse(req.body);
        if (!parsed.success) {
          throw new AppError(
            'Data input tidak valid',
            400,
            parsed.error.flatten().fieldErrors
          );
        }
        req.validated.body = parsed.data;
        req.body = parsed.data;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
