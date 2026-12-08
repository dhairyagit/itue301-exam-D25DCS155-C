const jwt = require("jsonwebtoken");
const HttpError = require("../utils/HttpError");

module.exports = function authGuard(req, res, next) {
  const authorization = req.get("Authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(new HttpError(401, "Authentication is required."));
  }
  try {
    const payload = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role, name: payload.name };
    return next();
  } catch {
    return next(new HttpError(401, "Your session is invalid or has expired."));
  }
};
