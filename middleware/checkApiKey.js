const HttpError = require("../errors/HttpError");

function checkApiKey(req, res, next) {
  const key = req.header("x-api-key");
  if (key !== process.env.API_KEY) {
    return next(new HttpError(401, "Неверный или отсутствующий API-ключ"));
  }
  next();
}

module.exports = checkApiKey;
