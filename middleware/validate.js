const HttpError = require("../errors/HttpError");

function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] || {});

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(new HttpError(400, "Ошибка валидации", details));
    }
    
    req.validated = req.validated || {};
    req.validated[source] = result.data;

    next();
  };
}

module.exports = validate;