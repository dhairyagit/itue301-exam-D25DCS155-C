const HttpError = require("../utils/HttpError");

module.exports = function authorize(...roles) {
  return function roleGuard(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) return next(new HttpError(403, "You do not have permission to perform this action."));
    next();
  };
};
