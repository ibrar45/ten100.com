const { ZodError } = require('zod');

function validateBody(schema) {
  return (req, res, next) => {
    try {
      req.validatedBody = schema.parse(req.body);
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = new Error('Validation failed');
        validationError.statusCode = 400;
        validationError.details = error.issues.map((item) => ({
          field: item.path.join('.'),
          message: item.message,
        }));
        return next(validationError);
      }
      return next(error);
    }
  };
}

function validateQuery(schema) {
  return (req, res, next) => {
    try {
      req.validatedQuery = schema.parse(req.query);
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = new Error('Validation failed');
        validationError.statusCode = 400;
        validationError.details = error.issues.map((item) => ({
          field: item.path.join('.'),
          message: item.message,
        }));
        return next(validationError);
      }
      return next(error);
    }
  };
}

module.exports = {
  validateBody,
  validateQuery,
};
